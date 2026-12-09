import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface EstadisticasAdmin {
  usuarios: { total: number; nuevos_30_dias: number; bloqueados: number };
  articulos_por_estado: {
    borrador: number;
    publicado: number;
    en_revision: number;
    retirado: number;
    vendido: number;
  };
  vendidos_por_mes: { mes: string; total: number }[];
  reportes: { pendiente: number; resuelto: number };
  acciones_moderacion: {
    mantener: number;
    retirar: number;
    avisar_usuario: number;
    bloquear_usuario: number;
  };
  categorias: { id: number; nombre: string; total: number }[];
}

@Injectable({ providedIn: 'root' })
export class EstadisticasService {
  private http = inject(HttpClient);

  getEstadisticas(): Observable<EstadisticasAdmin> {
    return this.http.get<EstadisticasAdmin>('/api/admin/estadisticas');
  }
}
