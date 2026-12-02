import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { FiltrosUsuariosAdmin, RespuestaUsuariosAdmin, RolUsuario, UsuarioAdmin } from './admin-usuarios.models';

@Injectable({
  providedIn: 'root',
})
export class AdminUsuariosService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = '/api/admin/usuarios';

  listarUsuarios(filtros: FiltrosUsuariosAdmin): Observable<RespuestaUsuariosAdmin> {
    let params = new HttpParams();

    if (filtros.q && filtros.q.trim()) {
      params = params.set('q', filtros.q.trim());
    }
    if (filtros.rol) {
      params = params.set('rol', filtros.rol);
    }
    if (filtros.bloqueado) {
      params = params.set('bloqueado', filtros.bloqueado);
    }
    if (filtros.eliminado) {
      params = params.set('eliminado', filtros.eliminado);
    }
    if (filtros.pagina) {
      params = params.set('pagina', String(filtros.pagina));
    }
    if (filtros.por_pagina) {
      params = params.set('por_pagina', String(filtros.por_pagina));
    }

    return this.http.get<RespuestaUsuariosAdmin>(this.baseUrl, { params });
  }

  cambiarRol(
    idUsuario: number,
    rol: RolUsuario
  ): Observable<{ message: string; usuario: UsuarioAdmin }> {
    return this.http.patch<{ message: string; usuario: UsuarioAdmin }>(
      `${this.baseUrl}/${idUsuario}/rol`,
      { rol }
    );
  }

  cambiarBloqueo(
    idUsuario: number,
    bloqueado: boolean
  ): Observable<{ message: string; usuario: UsuarioAdmin }> {
    return this.http.patch<{ message: string; usuario: UsuarioAdmin }>(
      `${this.baseUrl}/${idUsuario}/bloqueo`,
      { bloqueado }
    );
  }

  borrarUsuario(idUsuario: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/${idUsuario}`);
  }
}