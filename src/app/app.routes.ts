import { Routes } from '@angular/router';
import { isModuleEnabled } from './core/config/enabled-modules.config';

export const routes: Routes = [
  { path: '', redirectTo: 'accueil', pathMatch: 'full' },
  {
    path: 'accueil',
    title: 'AegirxCare — Accueil',
    loadComponent: () =>
      import('./features/accueil/accueil.component').then((m) => m.Accueil),
  },
  ...(isModuleEnabled('pui')
    ? [
        {
          path: 'pui',
          loadChildren: () => import('./features/pui/pui.routes').then((m) => m.PUI_ROUTES),
        },
      ]
    : []),
  ...(isModuleEnabled('logistique')
    ? [
        {
          path: 'logistique',
          title: 'AegirxCare — Logistique',
          loadComponent: () =>
            import('./features/logistique/logistique.component').then((m) => m.Logistique),
        },
      ]
    : []),
  ...(isModuleEnabled('gmao')
    ? [
        {
          path: 'gmao',
          title: 'AegirxCare — Maintenance Biomédicale (GMAO)',
          loadComponent: () => import('./features/gmao/gmao.component').then((m) => m.Gmao),
        },
      ]
    : []),
  ...(isModuleEnabled('qualite')
    ? [
        {
          path: 'qualite',
          title: 'AegirxCare — Qualité & Journal d’Audit HDS',
          loadComponent: () =>
            import('./features/qualite/qualite.component').then((m) => m.Qualite),
        },
      ]
    : []),
  ...(isModuleEnabled('rh')
    ? [
        {
          path: 'rh',
          title: 'AegirxCare — Ressources Humaines',
          loadComponent: () => import('./features/rh/rh.component').then((m) => m.Rh),
        },
      ]
    : []),
  ...(isModuleEnabled('finance')
    ? [
        {
          path: 'finance',
          title: 'AegirxCare — Finances',
          loadComponent: () =>
            import('./features/finance/finance.component').then((m) => m.Finance),
        },
      ]
    : []),
  ...(isModuleEnabled('achats')
    ? [
        {
          path: 'achats',
          title: 'AegirxCare — Achats',
          loadComponent: () => import('./features/achats/achats.component').then((m) => m.Achats),
        },
      ]
    : []),
  { path: '**', redirectTo: 'accueil' },
];
