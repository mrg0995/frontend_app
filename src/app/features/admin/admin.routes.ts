import { Routes } from '@angular/router';
import { InicioAdmin } from '../inicio-admin/inicio-admin';

export const ADMIN_ROUTES: Routes = [
  { path: '', component: InicioAdmin },
  {
    path: 'usuarios',
    loadComponent: () =>
      import('./usuarios/admin-usuarios.component').then(m => m.AdminUsuariosComponent),
  },
];