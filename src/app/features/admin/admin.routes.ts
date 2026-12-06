import { Routes } from '@angular/router';
import { InicioAdmin } from '../inicio-admin/inicio-admin';

export const ADMIN_ROUTES: Routes = [
  {
    path: 'estadisticas',
    loadComponent: () => import('./estadisticas/estadisticas').then(m => m.Estadisticas),
  },
  { path: '', component: InicioAdmin },
  {
    path: 'usuarios',
    loadComponent: () =>
      import('./usuarios/admin-usuarios.component').then(m => m.AdminUsuariosComponent),
  },
  // --- Categorías (Persona 2) ---
  {
    path: 'categorias',
    loadComponent: () => import('./categorias/categorias-admin').then(m => m.CategoriasAdmin)
  }
  // --- Fin categorías ---
];