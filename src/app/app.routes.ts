import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'pui', pathMatch: 'full' },
  {
    path: 'logistique',
    title: 'AegirxCare — Logistique',
    loadComponent: () =>
      import('./features/logistique/logistique.component').then((m) => m.Logistique),
  },
  {
    path: 'finance',
    title: 'AegirxCare — Finance',
    loadComponent: () =>
      import('./features/finance/finance.component').then((m) => m.Finance),
  },
  {
    path: 'pui',
    title: 'AegirxCare — Pharmacie Hospitalière (PUI)',
    loadComponent: () => import('./features/pui/pui.component').then((m) => m.Pui),
  },
  {
    path: 'gmao',
    title: 'AegirxCare — Maintenance Biomédicale (GMAO)',
    loadComponent: () => import('./features/gmao/gmao.component').then((m) => m.Gmao),
  },
  {
    path: 'qualite',
    title: 'AegirxCare — Qualité & Journal d’Audit HDS',
    loadComponent: () => import('./features/qualite/qualite.component').then((m) => m.Qualite),
  },
  {
    path: 'rh',
    title: 'AegirxCare — Ressources Humaines',
    loadComponent: () => import('./features/rh/rh.component').then((m) => m.Rh),
  },
  {
    path: 'achats',
    title: 'AegirxCare — Finances & Achats',
    loadComponent: () => import('./features/achats/achats.component').then((m) => m.Achats),
  },
  { path: '**', redirectTo: 'pui' },
];
