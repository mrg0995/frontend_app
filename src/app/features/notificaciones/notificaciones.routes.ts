import { Routes } from '@angular/router';

export const NOTIFICACIONES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./pagina-notificaciones/pagina-notificaciones').then(m => m.PaginaNotificaciones),
  },
];
