import { Component, HostListener, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Notificacion, NotificacionesService } from '../../../core/notificaciones.service';

@Component({
  selector: 'app-campana-notificaciones',
  imports: [DatePipe, RouterLink],
  templateUrl: './campana-notificaciones.html',
  styleUrl: './campana-notificaciones.css',
})
export class CampanaNotificaciones {
  avisos = inject(NotificacionesService);
  abierto = signal(false);

  cambiar(evento: Event) {
    evento.stopPropagation();
    this.abierto.update(v => !v);
    if (this.abierto()) this.avisos.cargar();
  }

  abrir(n: Notificacion) {
    this.avisos.abrir(n, () => this.cerrar());
  }

  @HostListener('document:click')
  @HostListener('document:keydown.escape')
  cerrar() {
    this.abierto.set(false);
  }
}
