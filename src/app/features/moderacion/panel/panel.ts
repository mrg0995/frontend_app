import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ModeracionService, describirDestino } from '../moderacion.service';
import { ACCION_LABEL, EstadoReporte, REPORT_TYPE_LABEL, ReporteModeracion } from '../../../core/models';
import { Subscription } from 'rxjs';

/** /moderacion: reportes pendientes o resueltos (?estado=resuelto) */
@Component({
  selector: 'app-panel-moderacion',
  imports: [DatePipe, RouterLink],
  templateUrl: './panel.html',
  styleUrl: './panel.css'
})
export class PanelModeracion {
  private moderacion = inject(ModeracionService);

  estado = input<string>();
  estadoActual = computed<EstadoReporte>(() => (this.estado() === 'resuelto' ? 'resuelto' : 'pendiente'));

  reportes = signal<ReporteModeracion[] | null>(null);
  error = signal<string | null>(null);
  cargando = signal(false);
  private peticion?: Subscription;

  readonly tipos = REPORT_TYPE_LABEL;
  readonly acciones = ACCION_LABEL;
  readonly describir = describirDestino;

  constructor() {
    effect(() => {
      const estado = this.estadoActual();
      untracked(() => this.cargar(estado));
    });
  }

    cargar(estado: EstadoReporte = this.estadoActual()) {
    this.peticion?.unsubscribe();
    this.cargando.set(true);
    this.error.set(null);
    this.peticion = this.moderacion.getReportes(estado).subscribe({
      next: (lista) => {
        this.reportes.set(lista);
        this.cargando.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message ?? 'No se han podido cargar los reportes');
        this.cargando.set(false);
      }
    });
  }
}
