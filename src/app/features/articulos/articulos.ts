import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Articulo, ArticuloTarjeta, EstadoConservacion, Foto } from '../../core/models';

const API = '/api';

/** Máximo de fotos por artículo, como en el back */
export const MAX_FOTOS = 5;

/** Datos que envía el formulario al crear o editar un artículo */
export interface DatosArticulo {
  titulo: string;
  descripcion: string;
  precio: number;
  id_categoria: number;
  estado_conservacion: EstadoConservacion;
  ubicacion?: string | null;
}

/**
 * Servicio de artículos del usuario: Mis artículos, crear, editar, borrar,
 * publicar, marcar como vendido y fotos.
 * Las categorías están en core/categorias.ts (servicio de Javi).
 * Las rutas y las respuestas son las del contrato de docs/api.md.
 */
@Injectable({ providedIn: 'root' })
export class Articulos {
  private http = inject(HttpClient);

  // ---------- Leer ----------

  /** Mis artículos en todos los estados, del más reciente al más antiguo. GET /api/usuarios/perfil/articulos */
  getMisArticulos(): Observable<ArticuloTarjeta[]> {
    return this.http.get<ArticuloTarjeta[]>(`${API}/usuarios/perfil/articulos`);
  }

  /** Un artículo mío en cualquier estado, para editarlo. GET /api/usuarios/perfil/articulos/:id */
  getMiArticulo(id: number): Observable<Articulo> {
    return this.http.get<Articulo>(`${API}/usuarios/perfil/articulos/${id}`);
  }

  /** Detalle público: solo publicados y vendidos. GET /api/articulos/:id */
  getArticulo(id: number): Observable<Articulo> {
    return this.http.get<Articulo>(`${API}/articulos/${id}`);
  }

  // ---------- Crear, editar y borrar ----------

  /** Crea el artículo como borrador. POST /api/articulos */
  crear(datos: DatosArticulo): Observable<Articulo> {
    return this.http.post<Articulo>(`${API}/articulos`, datos);
  }

  /** PUT /api/articulos/:id */
  editar(id: number, datos: DatosArticulo): Observable<Articulo> {
    return this.http.put<Articulo>(`${API}/articulos/${id}`, datos);
  }

  /** DELETE /api/articulos/:id */
  borrar(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${API}/articulos/${id}`);
  }

  // ---------- Cambios de estado ----------

  /** De borrador a publicado. Necesita al menos una foto. PATCH /api/articulos/:id/publicar */
  publicar(id: number): Observable<Articulo> {
    return this.http.patch<Articulo>(`${API}/articulos/${id}/publicar`, {});
  }

  /** De publicado a vendido. PATCH /api/articulos/:id/vendido */
  marcarVendido(id: number): Observable<Articulo> {
    return this.http.patch<Articulo>(`${API}/articulos/${id}/vendido`, {});
  }

  // ---------- Fotos ----------

  /**
   * Sube una o varias fotos en el campo "fotos" y devuelve todas las fotos del artículo.
   * POST /api/fotos/articulo/:id
   */
  subirFotos(idArticulo: number, archivos: File[]): Observable<Foto[]> {
    const datos = new FormData();
    archivos.forEach(archivo => datos.append('fotos', archivo));
    return this.http.post<Foto[]>(`${API}/fotos/articulo/${idArticulo}`, datos);
  }

  /** Borra una foto y devuelve las que le quedan al artículo. DELETE /api/fotos/:idFoto */
  borrarFoto(idFoto: number): Observable<Foto[]> {
    return this.http.delete<Foto[]>(`${API}/fotos/${idFoto}`);
  }
}
