import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
import { SocketService, NotificacionSocket } from './socket.service';
import { Notificacion, NotificacionesService } from './notificaciones.service';

const aviso: Notificacion = {
  id: 1, tipo: 'mensaje', texto: 'Tienes un mensaje nuevo', enlace: '/mensajes/3',
  leida: false, fecha_creacion: '2026-11-26T10:00:00Z',
};
const url = '/api/notificaciones';

describe('NotificacionesService', () => {
  let servicio: NotificacionesService;
  let http: HttpTestingController;
  const usuario = signal<{ id: number } | null>(null);
  const evento = signal<NotificacionSocket | null>(null);
  const destinos: string[] = [];

  function responder(lista: Notificacion[], sinLeer: number) {
    http.expectOne({ method: 'GET', url }).flush(lista);
    http.expectOne({ method: 'GET', url: `${url}/sin-leer` }).flush({ sin_leer: sinLeer });
  }

  function iniciar(lista = [aviso], sinLeer = 1) {
    usuario.set({ id: 3 });
    TestBed.tick();
    responder(lista, sinLeer);
  }

  beforeEach(() => {
    usuario.set(null);
    evento.set(null);
    destinos.length = 0;
    TestBed.configureTestingModule({ providers: [
      provideHttpClient(), provideHttpClientTesting(),
      { provide: AuthService, useValue: { user: usuario } },
      { provide: SocketService, useValue: { ultimaNotificacion: evento } },
      { provide: Router, useValue: { navigateByUrl: (ruta: string) => {
        destinos.push(ruta);
        return Promise.resolve(true);
      } } },
    ] });
    servicio = TestBed.inject(NotificacionesService);
    http = TestBed.inject(HttpTestingController);
    TestBed.tick();
  });

  afterEach(() => http.verify());

  it('no pide avisos sin sesión', () => {
    http.expectNone(url);
    http.expectNone(`${url}/sin-leer`);
    expect(servicio.sinLeer()).toBe(0);
  });

  it('carga el listado, el contador real y solo cinco avisos en el desplegable', () => {
    const lista = Array.from({ length: 6 }, (_, i) => ({ ...aviso, id: i + 1 }));
    iniciar(lista, 12);
    expect(servicio.notificaciones().length).toBe(6);
    expect(servicio.ultimas().length).toBe(5);
    expect(servicio.sinLeer()).toBe(12);
  });

  it('suma un aviso de socket y no lo cuenta dos veces', () => {
    iniciar();
    const nuevo = { ...aviso, id: 2 };
    evento.set(nuevo);
    TestBed.tick();
    expect(servicio.sinLeer()).toBe(2);
    responder([nuevo, aviso], 2);
    evento.set({ ...nuevo });
    TestBed.tick();
    http.expectNone(url);
    expect(servicio.sinLeer()).toBe(2);
  });

  it('marca una como leída y navega a su ruta', () => {
    iniciar();
    servicio.abrir(aviso);
    http.expectOne({ method: 'PATCH', url: `${url}/1/leida` }).flush({ ...aviso, leida: true });
    expect(destinos).toEqual(['/mensajes/3']);
    expect(servicio.sinLeer()).toBe(0);
    responder([{ ...aviso, leida: true }], 0);
  });

  it('marca todas y actualiza el contador', () => {
    iniciar();
    servicio.leerTodas();
    http.expectOne({ method: 'PATCH', url: `${url}/leidas` }).flush({ message: 'OK' });
    expect(servicio.notificaciones()[0].leida).toBe(true);
    expect(servicio.sinLeer()).toBe(0);
    responder([{ ...aviso, leida: true }], 0);
  });

  it('limpia los datos al cerrar sesión', () => {
    iniciar();
    usuario.set(null);
    TestBed.tick();
    expect(servicio.notificaciones()).toEqual([]);
    expect(servicio.sinLeer()).toBe(0);
  });

  it('no navega ni cambia el contador si falla marcar como leída', () => {
    iniciar();
    servicio.abrir(aviso);
    http.expectOne({ method: 'PATCH', url: `${url}/1/leida` }).flush({}, { status: 403, statusText: 'Forbidden' });
    expect(servicio.sinLeer()).toBe(1);
    expect(destinos).toEqual([]);
    expect(servicio.error()).not.toBe('');
  });
});
