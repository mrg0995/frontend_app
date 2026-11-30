import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { forkJoin, Subscription } from 'rxjs';
import { AuthService } from './auth.service';
import { SocketService, NotificacionSocket } from './socket.service';

export interface Notificacion {
  id: number;
  tipo: 'mensaje' | 'cambio_estado' | 'moderacion';
  texto: string;
  enlace: string | null;
  leida: boolean;
  fecha_creacion: string;
}

@Injectable({ providedIn: 'root' })
export class NotificacionesService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private socket = inject(SocketService);
  private router = inject(Router);
  private readonly url = '/api/notificaciones';

  private lista = signal<Notificacion[]>([]);
  private contador = signal(0);
  readonly notificaciones = this.lista.asReadonly();
  readonly sinLeer = this.contador.asReadonly();
  readonly ultimas = computed(() => this.lista().slice(0, 5));
  readonly cargando = signal(false);
  readonly guardando = signal(false);
  readonly error = signal('');

  private idSesion: number | null = null;
  private ultimoEvento: NotificacionSocket | null = null;
  private recibidas = new Set<number>();
  private carga?: Subscription;
  private guardado?: Subscription;

  constructor() {
    effect(() => {
      const id = this.auth.user()?.id ?? null;
      const evento = this.socket.ultimaNotificacion();
      untracked(() => {
        if (id !== this.idSesion) {
          this.carga?.unsubscribe();
          this.guardado?.unsubscribe();
          this.idSesion = id;
          this.ultimoEvento = evento;
          this.recibidas.clear();
          this.lista.set([]);
          this.contador.set(0);
          this.cargando.set(false);
          this.guardando.set(false);
          this.error.set('');
          if (id !== null) this.cargar();
        } else if (id !== null && evento !== this.ultimoEvento) {
          this.ultimoEvento = evento;
          if (evento) this.recibir(evento);
        }
      });
    });
  }

  getNotificaciones() {
    return this.http.get<Notificacion[]>(this.url);
  }

  getSinLeer() {
    return this.http.get<{ sin_leer: number }>(`${this.url}/sin-leer`);
  }

  marcarLeida(id: number) {
    return this.http.patch<Notificacion>(`${this.url}/${id}/leida`, {});
  }

  marcarTodasLeidas() {
    return this.http.patch<{ message: string }>(`${this.url}/leidas`, {});
  }

  cargar() {
    const id = this.idSesion;
    if (id === null || this.auth.user()?.id !== id) return;
    // Si llega otro aviso mientras se carga, solo usamos la respuesta más reciente.
    this.carga?.unsubscribe();
    this.cargando.set(true);
    this.error.set('');
    this.carga = forkJoin({ lista: this.getNotificaciones(), contador: this.getSinLeer() }).subscribe({
      next: ({ lista, contador }) => {
        if (this.auth.user()?.id !== id) return;
        this.lista.set(lista);
        this.contador.set(contador.sin_leer);
        this.cargando.set(false);
      },
      error: () => {
        if (this.auth.user()?.id !== id) return;
        this.error.set('No se han podido cargar los avisos. Inténtalo de nuevo.');
        this.cargando.set(false);
      },
    });
  }

  private recibir(evento: NotificacionSocket) {
    const id = evento['id'];
    if (typeof id !== 'number' || this.recibidas.has(id)) return;
    this.recibidas.add(id);
    const yaEstaba = this.lista().some(n => n.id === id);
    if (!yaEstaba && evento['leida'] !== true) this.contador.update(n => n + 1);
    // El back guarda el aviso antes de emitirlo. Recargamos para incluirlo en la lista
    // y cuadrar el total aunque haya varias pestañas o lleguen varios avisos juntos.
    this.cargar();
  }

  abrir(notificacion: Notificacion, alAbrir?: () => void) {
    const id = this.idSesion;
    if (id === null || this.auth.user()?.id !== id || this.guardando()) return;
    const navegar = () => {
      alAbrir?.();
      const enlace = notificacion.enlace;
      // El contrato usa rutas internas de Angular, no direcciones externas.
      if (enlace && /^\/(?![\/\\])/.test(enlace)) {
        void this.router.navigateByUrl(enlace).catch(() => {
          this.error.set('No se ha podido abrir el enlace del aviso.');
        });
      }
    };
    if (notificacion.leida) {
      navegar();
      return;
    }
    this.guardando.set(true);
    this.error.set('');
    this.guardado = this.marcarLeida(notificacion.id).subscribe({
      next: actualizada => {
        if (this.auth.user()?.id !== id) return;
        this.lista.update(lista => lista.map(n => n.id === actualizada.id ? actualizada : n));
        this.contador.update(n => Math.max(0, n - 1));
        this.guardando.set(false);
        this.cargar();
        navegar();
      },
      error: () => {
        if (this.auth.user()?.id !== id) return;
        this.guardando.set(false);
        this.error.set('No se ha podido marcar el aviso como leído.');
      },
    });
  }

  leerTodas() {
    const id = this.idSesion;
    if (id === null || this.auth.user()?.id !== id || this.guardando()) return;
    this.guardando.set(true);
    this.error.set('');
    this.guardado = this.marcarTodasLeidas().subscribe({
      next: () => {
        if (this.auth.user()?.id !== id) return;
        this.lista.update(lista => lista.map(n => ({ ...n, leida: true })));
        this.contador.set(0);
        this.guardando.set(false);
        this.cargar();
      },
      error: () => {
        if (this.auth.user()?.id !== id) return;
        this.guardando.set(false);
        this.error.set('No se han podido marcar todos los avisos como leídos.');
      },
    });
  }
}
