import { Injectable, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthService } from './auth.service';
import { ArticuloTarjeta } from './models';

const API = '/api/favoritos';

/**
 * Favoritos del usuario (docs/api.md, «Favoritos»).
 * Guarda los ids de mis favoritos en una señal: así el corazón de cada tarjeta sabe si está marcado
 * sin pedir nada al back. Se cargan al iniciar sesión y se vacían al cerrarla.
 */
@Injectable({ providedIn: 'root' })
export class FavoritosService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  readonly ids = signal<number[]>([]);

  constructor() {
    effect(() => {
      if (this.auth.isLogged()) {
        this.getFavoritos().subscribe();
      } else {
        this.ids.set([]);
      }
    });
  }

  /** Mis favoritos en formato tarjeta, del más reciente al más antiguo */
  getFavoritos(): Observable<ArticuloTarjeta[]> {
    return this.http.get<ArticuloTarjeta[]>(API).pipe(
      tap(lista => this.ids.set(lista.map(a => a.id)))
    );
  }

  guardar(idArticulo: number): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${API}/${idArticulo}`, {}).pipe(
      tap(() => this.ids.set([...this.ids(), idArticulo]))
    );
  }

  quitar(idArticulo: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${API}/${idArticulo}`).pipe(
      tap(() => this.ids.set(this.ids().filter(id => id !== idArticulo)))
    );
  }
}
