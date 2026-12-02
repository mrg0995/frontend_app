import { Routes } from '@angular/router';

export const MODERACION_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./panel/panel').then((m) => m.PanelModeracion) },
  { path: 'reportes/:idReporte', loadComponent: () => import('./reporte/reporte').then((m) => m.ReporteModeracionDetalle) },
  { path: 'historial', loadComponent: () => import('./historial/historial').then((m) => m.HistorialModeracion) }
];
