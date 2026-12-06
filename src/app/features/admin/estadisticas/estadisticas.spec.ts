import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Estadisticas, porcentaje } from './estadisticas';
import { EstadisticasAdmin, EstadisticasService } from './estadisticas.service';

const url = '/api/admin/estadisticas';
const datos: EstadisticasAdmin = {
  usuarios: { total: 7, nuevos_30_dias: 5, bloqueados: 1 },
  articulos_por_estado: { borrador: 0, publicado: 8, en_revision: 1, retirado: 0, vendido: 2 },
  vendidos_por_mes: [{ mes: '2026-11', total: 2 }],
  reportes: { pendiente: 3, resuelto: 4 },
  acciones_moderacion: { mantener: 1, retirar: 1, avisar_usuario: 1, bloquear_usuario: 1 },
  categorias: [{ id: 1, nombre: 'Anillos', total: 5 }],
};

describe('Estadísticas de administración', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [Estadisticas],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('el servicio consulta el endpoint real con GET', () => {
    let resultado: EstadisticasAdmin | undefined;
    TestBed.inject(EstadisticasService).getEstadisticas().subscribe(r => resultado = r);
    http.expectOne({ method: 'GET', url }).flush(datos);
    expect(resultado).toEqual(datos);
  });

  it('la pantalla carga las tarjetas y los tres gráficos', () => {
    const fixture = TestBed.createComponent(Estadisticas);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Cargando estadísticas');
    http.expectOne(url).flush(datos);
    fixture.detectChanges();
    expect(fixture.componentInstance.estados().length).toBe(5);
    expect(fixture.componentInstance.ventas()).toEqual([{ nombre: '11/2026', total: 2 }]);
    expect(fixture.nativeElement.textContent).toContain('Anillos');
    expect(fixture.nativeElement.querySelectorAll('.dato').length).toBe(9);
    expect(fixture.nativeElement.querySelectorAll('.barra').length).toBe(7);
  });

  it('enseña mensajes si no hay ventas ni categorías con artículos', () => {
    const fixture = TestBed.createComponent(Estadisticas);
    fixture.detectChanges();
    http.expectOne(url).flush({ ...datos, vendidos_por_mes: [], categorias: [] });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Todavía no hay artículos vendidos');
    expect(fixture.nativeElement.textContent).toContain('Todavía no hay artículos en las categorías');
  });

  it('muestra el error de permisos y permite volver a cargar', () => {
    const fixture = TestBed.createComponent(Estadisticas);
    fixture.detectChanges();
    http.expectOne(url).flush({}, { status: 403, statusText: 'Forbidden' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No tienes permiso');
    fixture.componentInstance.cargar();
    http.expectOne(url).flush(datos);
    fixture.detectChanges();
    expect(fixture.componentInstance.error()).toBe('');
    expect(fixture.componentInstance.datos()?.usuarios.total).toBe(7);
  });

  it('las barras tienen escala proporcional y no dividen por cero', () => {
    const barras = [{ nombre: 'Anillos', total: 8 }, { nombre: 'Collares', total: 2 }];
    expect(porcentaje(8, barras)).toBe(100);
    expect(porcentaje(2, barras)).toBe(25);
    expect(porcentaje(0, [])).toBe(0);
    expect(porcentaje(0, [{ nombre: 'Anillos', total: 0 }])).toBe(0);
  });
});
