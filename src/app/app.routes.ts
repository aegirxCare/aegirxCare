import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'dpi', pathMatch: 'full' },
  {
    path: 'dpi',
    title: 'AegirxCare — Patient Chart (DPI)',
    loadComponent: () => import('./features/dpi/dpi-page').then((m) => m.DpiPage),
  },
  {
    path: 'mar',
    title: 'AegirxCare — Bedside Care Timeline (MAR)',
    loadComponent: () => import('./features/mar/mar-page').then((m) => m.MarPage),
  },
  {
    path: 'pui',
    title: 'AegirxCare — Hospital Pharmacy (PUI)',
    loadComponent: () => import('./features/pui/pui-page').then((m) => m.PuiPage),
  },
  {
    path: 'gmao',
    title: 'AegirxCare — Biomedical Maintenance (GMAO)',
    loadComponent: () => import('./features/gmao/gmao-page').then((m) => m.GmaoPage),
  },
  {
    path: 'qualite',
    title: 'AegirxCare — Quality & HDS Audit Trail',
    loadComponent: () => import('./features/qualite/qualite-page').then((m) => m.QualitePage),
  },
  { path: '**', redirectTo: 'dpi' },
];
