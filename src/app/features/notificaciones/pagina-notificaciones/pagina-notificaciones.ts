import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { NotificacionesService } from '../../../core/notificaciones.service';

@Component({
  imports: [DatePipe],
  templateUrl: './pagina-notificaciones.html',
  styleUrl: './pagina-notificaciones.css',
})
export class PaginaNotificaciones {
  avisos = inject(NotificacionesService);

  ngOnInit() {
    this.avisos.cargar();
  }
}
