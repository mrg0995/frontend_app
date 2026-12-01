import { Routes } from '@angular/router';

export const MODERACION_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./panel/panel').then((m) => m.PanelModeracion) }
];
