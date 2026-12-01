import { Component, computed, effect, inject, input, signal, untracked } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ModeracionService } from '../moderacion.service';
import { AuthService } from '../../../core/auth.service';
import { ACCION_LABEL, AccionModeracion, REPORT_TYPE_LABEL, ReporteModeracion, STATUS_LABEL } from '../../../core/models';

/** Máximo de caracteres del comentario (docs/api.md) */
const MAX_COMENTARIO = 1000;

/** /moderacion/reportes/:idReporte: un reporte con todos sus datos y el formulario de decisión */
@Component({
  selector: 'app-reporte-moderacion',
  imports: [DatePipe, RouterLink, ReactiveFormsModule],
  templateUrl: './reporte.html',
  styleUrl: './reporte.css'
})
export class ReporteModeracionDetalle {
  private moderacion = inject(ModeracionService);
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);

  /** Llega del parámetro :idReporte de la URL (withComponentInputBinding) */
  idReporte = input.required<string>();

  /** El reporte; null mientras se carga */
  reporte = signal<ReporteModeracion | null>(null);
  error = signal<string | null>(null);
  errorDecision = signal<string | null>(null);
  guardando = signal(false);
  resueltos = signal<number | null>(null);

  readonly tipos = REPORT_TYPE_LABEL;
  readonly estados = STATUS_LABEL;
  readonly etiquetas = ACCION_LABEL;
  readonly maxComentario = MAX_COMENTARIO;

  form = this.fb.nonNullable.group({
    accion: ['' as AccionModeracion | '', Validators.required],
    comentario: ['', [Validators.required, Validators.maxLength(MAX_COMENTARIO)]]
  });

  /** Acciones posibles: retirar solo tiene sentido en un artículo */
  acciones = computed<AccionModeracion[]>(() =>
    this.reporte()?.tipo === 'articulo'
      ? ['mantener', 'retirar', 'avisar_usuario', 'bloquear_usuario']
      : ['mantener', 'avisar_usuario', 'bloquear_usuario']
  );

  /** El back no deja decidir sobre un reporte tuyo o que te afecta (403): se avisa antes */
  noPuedoDecidir = computed(() => {
    const r = this.reporte();
    const idYo = this.auth.user()?.id;
    return !!r && (r.denunciante.id === idYo || r.afectado.id === idYo);
  });

  constructor() {
    effect(() => {
      const id = Number(this.idReporte());
      untracked(() => this.cargar(id));
    });
  }

  cargar(id: number) {
    this.reporte.set(null);
    this.error.set(null);
    this.moderacion.getReporte(id).subscribe({
      next: (r) => this.reporte.set(r),
      error: (err) => this.error.set(err.error?.message ?? 'No se ha podido cargar el reporte')
    });
  }

  /** Nombre de quien ha escrito un mensaje de la conversación reportada */
  autor(idEmisor: number): string {
    const conversacion = this.reporte()?.destino.conversacion;
    if (!conversacion) return '';
    return idEmisor === conversacion.comprador.id ? conversacion.comprador.nombre_usuario : conversacion.vendedor.nombre_usuario;
  }

  decidir() {
    const r = this.reporte();
    if (!r || this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { accion, comentario } = this.form.getRawValue();
    if (!comentario.trim()) {
      this.form.controls.comentario.setErrors({ required: true });
      return;
    }

    this.guardando.set(true);
    this.errorDecision.set(null);
    this.moderacion.decidir(r.id, accion as AccionModeracion, comentario.trim()).subscribe({
      next: (respuesta) => {
        this.reporte.set(respuesta.reporte);
        this.resueltos.set(respuesta.resueltos);
        this.guardando.set(false);
      },
      error: (err) => {
        this.errorDecision.set(err.error?.message ?? 'No se ha podido guardar la decisión');
        this.guardando.set(false);
      }
    });
  }
}
