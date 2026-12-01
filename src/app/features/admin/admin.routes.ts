import { Routes } from '@angular/router';
import { InicioAdmin } from '../inicio-admin/inicio-admin';

export const ADMIN_ROUTES: Routes = [
  { path: '', component: InicioAdmin },
  // --- Categorías (Persona 2) ---
  {
    path: 'categorias',
    loadComponent: () => import('./categorias/categorias-admin').then(m => m.CategoriasAdmin)
  }
  // --- Fin categorías ---
];