import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AccionModeracion, DecisionHistorial, EstadoReporte, ReporteModeracion } from '../../core/models';

const API = '/api/moderacion';

/** Respuesta del back al guardar una decisión */
export interface RespuestaDecision {
  message: string;
  resueltos: number;
  reporte: ReporteModeracion;
}

/** Llamadas al back de moderación (docs/api.md, «Moderación») */
@Injectable({ providedIn: 'root' })
export class ModeracionService {
  private http = inject(HttpClient);

  /** Reportes pendientes (del más antiguo al más reciente) o resueltos (del más reciente al más antiguo) */
  getReportes(estado: EstadoReporte): Observable<ReporteModeracion[]> {
    return this.http.get<ReporteModeracion[]>(`${API}/reportes`, { params: { estado } });
  }

  /** Un reporte con todos sus datos (y sus mensajes si es de una conversación) */
  getReporte(idReporte: number): Observable<ReporteModeracion> {
    return this.http.get<ReporteModeracion>(`${API}/reportes/${idReporte}`);
  }

  /** Guarda la decisión: también resuelve los demás pendientes del mismo destino */
  decidir(idReporte: number, accion: AccionModeracion, comentario: string): Observable<RespuestaDecision> {
    return this.http.post<RespuestaDecision>(`${API}/reportes/${idReporte}/accion`, { accion, comentario });
  }

  /** Las 100 decisiones más recientes */
  getHistorial(): Observable<DecisionHistorial[]> {
    return this.http.get<DecisionHistorial[]>(`${API}/historial`);
  }
}

/**
 * Describe en una línea qué se ha reportado (el tipo va aparte, en su etiqueta)
 */
export function describirDestino(reporte: Pick<ReporteModeracion, 'destino'>): string {
  const { articulo, usuario, conversacion } = reporte.destino;
  if (articulo) {
    return `«${articulo.titulo}»`;
  }
  if (usuario) {
    return usuario.nombre_usuario;
  }
  if (conversacion) {
    return `«${conversacion.articulo.titulo}» (${conversacion.comprador.nombre_usuario} y ${conversacion.vendedor.nombre_usuario})`;
  }
  return '';
}
