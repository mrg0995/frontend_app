import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Categoria } from './models';

/**
 * Categorías de las joyas (Anillos, Collares…).
 * Las usan el inicio, los filtros de la búsqueda y el formulario de publicar artículo.
 * crear, editar y borrar son solo para el administrador.
 */
@Injectable({ providedIn: 'root' })
export class Categorias {
  private http = inject(HttpClient);

  getCategorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>('/api/categorias');
  }

  crear(nombre: string): Observable<{ message: string; categoria: Categoria }> {
    return this.http.post<{ message: string; categoria: Categoria }>('/api/admin/categorias', { nombre });
  }

  editar(id: number, nombre: string): Observable<{ message: string; categoria: Categoria }> {
    return this.http.put<{ message: string; categoria: Categoria }>(`/api/admin/categorias/${id}`, { nombre });
  }

  borrar(id: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`/api/admin/categorias/${id}`);
  }
}