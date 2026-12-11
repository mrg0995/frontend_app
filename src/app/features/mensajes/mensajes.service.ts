import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Conversacion } from '../../core/models';

const API = '/api';

@Injectable({ providedIn: 'root' })
export class MensajesService {
  private http = inject(HttpClient);

  /** Cambia cada vez que se marca una conversación como leída, para que el contador se actualice */
  readonly leidas = signal(0);

  avisarLeidas() {
    this.leidas.update(n => n + 1);
  }

  getConversaciones(): Observable<Conversacion[]> {
    return this.http.get<Conversacion[]>(`${API}/conversaciones`);
  }

  getSinLeer(): Observable<number> {
    return this.http
      .get<{ sin_leer: number }>(`${API}/conversaciones/sin-leer`)
      .pipe(map(r => r.sin_leer));
  }
}
