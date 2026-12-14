import { Routes } from '@angular/router';
import { isModuleEnabled } from './core/config/enabled-modules.config';

export const routes: Routes = [
  { path: '', redirectTo: 'accueil', pathMatch: 'full' },
  {
    path: 'accueil',
    title: 'AegirxCare — Accueil',
    loadComponent: () => import('./features/accueil/accueil.component').then((m) => m.Accueil),
  },
  ...(isModuleEnabled('pui')
    ? [
        {
          path: 'pui',
          loadChildren: () => import('./features/pui/pui.routes').then((m) => m.PUI_ROUTES),
        },
      ]
    : []),
  { path: '**', redirectTo: 'accueil' },
];
