import { Component, DestroyRef, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EstadisticasAdmin, EstadisticasService } from './estadisticas.service';

interface Barra {
  nombre: string;
  total: number;
}

// Todas las barras del mismo gráfico tienen la misma escala.
export function porcentaje(total: number, barras: Barra[]): number {
  const maximo = Math.max(0, ...barras.map(b => b.total));
  return maximo > 0 ? total / maximo * 100 : 0;
}

@Component({
  selector: 'app-estadisticas',
  imports: [RouterLink],
  templateUrl: './estadisticas.html',
  styleUrl: './estadisticas.css',
})
export class Estadisticas implements OnInit {
  private servicio = inject(EstadisticasService);
  private destroyRef = inject(DestroyRef);

  datos = signal<EstadisticasAdmin | null>(null);
  cargando = signal(false);
  error = signal('');

  estados = computed<Barra[]>(() => {
    const a = this.datos()?.articulos_por_estado;
    if (!a) return [];
    return [
      { nombre: 'Borrador', total: a.borrador },
      { nombre: 'Publicado', total: a.publicado },
      { nombre: 'En revisión', total: a.en_revision },
      { nombre: 'Retirado', total: a.retirado },
      { nombre: 'Vendido', total: a.vendido },
    ];
  });

  ventas = computed<Barra[]>(() => (this.datos()?.vendidos_por_mes ?? []).map(v => ({
    nombre: `${v.mes.slice(5, 7)}/${v.mes.slice(0, 4)}`,
    total: v.total,
  })));

  categorias = computed<Barra[]>(() => (this.datos()?.categorias ?? []).map(c => ({
    nombre: c.nombre,
    total: c.total,
  })));

  ancho = porcentaje;

  ngOnInit() {
    this.cargar();
  }

  cargar() {
    if (this.cargando()) return;
    this.cargando.set(true);
    this.error.set('');
    this.servicio.getEstadisticas().pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: datos => {
        this.datos.set(datos);
        this.cargando.set(false);
      },
      error: e => {
        this.datos.set(null);
        this.error.set(e.status === 403 ? 'No tienes permiso para ver las estadísticas.' : 'No se han podido cargar las estadísticas.');
        this.cargando.set(false);
      },
    });
  }
}
