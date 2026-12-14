import { Routes } from '@angular/router';

export const PUI_ROUTES: Routes = [
  {
    path: '',
    children: [
      { path: '', redirectTo: 'entrees', pathMatch: 'full' },
      {
        path: 'entrees',
        loadChildren: () =>
          import('./entrees/entree-stock.routes').then((m) => m.ENTREE_STOCK_ROUTES),
      },
    ],
  },
  { path: '**', redirectTo: 'entrees', pathMatch: 'full' },
];
