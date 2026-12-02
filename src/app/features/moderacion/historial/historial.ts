import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ModeracionService, describirDestino } from '../moderacion.service';
import { ACCION_LABEL, DecisionHistorial, REPORT_TYPE_LABEL } from '../../../core/models';

/** /moderacion/historial: las 100 decisiones más recientes */
@Component({
  selector: 'app-historial-moderacion',
  imports: [DatePipe, RouterLink],
  templateUrl: './historial.html',
  styleUrl: './historial.css'
})
export class HistorialModeracion {
  private moderacion = inject(ModeracionService);

  decisiones = signal<DecisionHistorial[] | null>(null);
  error = signal<string | null>(null);

  readonly tipos = REPORT_TYPE_LABEL;
  readonly acciones = ACCION_LABEL;
  readonly describir = describirDestino;

  constructor() {
    this.cargar();
  }

  cargar() {
    this.decisiones.set(null);
    this.error.set(null);
    this.moderacion.getHistorial().subscribe({
      next: (lista) => this.decisiones.set(lista),
      error: (err) => this.error.set(err.error?.message ?? 'No se ha podido cargar el historial')
    });
  }
}
