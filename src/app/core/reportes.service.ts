import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

/** Qué se puede reportar (docs/api.md, «Reportes») */
export type TipoReporte = 'articulo' | 'usuario' | 'conversacion';

/** Reporte tal como lo devuelve el back */
export interface Reporte {
    id: number;
    tipo: TipoReporte;
    id_articulo: number | null;
    id_usuario_reportado: number | null;
    id_conversacion: number | null;
    motivo: string;
    estado: 'pendiente' | 'resuelto';
    fecha_creacion: string;
}

/** Máximo de caracteres del motivo (el back responde 400 si se pasa) */
export const MAX_MOTIVO = 255;

/** Campo del cuerpo donde va el id según el tipo */
const CAMPO_DESTINO: Record<TipoReporte, string> = {
    articulo: 'id_articulo',
    usuario: 'id_usuario_reportado',
    conversacion: 'id_conversacion'
};

@Injectable({ providedIn: 'root' })
export class ReportesService {
    private http = inject(HttpClient);

    /**
     * Reporta un artículo, un usuario o una conversación.
     * POST /api/reportes
     * Errores: 400 (datos), 403 (es tuyo o no participas), 404 (no existe), 409 (ya lo has reportado)
     */
    crear(tipo: TipoReporte, idDestino: number, motivo: string): Observable<Reporte> {
        return this.http.post<Reporte>('/api/reportes', {
            tipo,
            [CAMPO_DESTINO[tipo]]: idDestino,
            motivo
        });
    }
}
