import { Routes } from '@angular/router';
import { StockComponent } from './stock.component';
import { RechercheComponent } from './containers/recherche/recherche.component';


export const STOCK_ROUTES: Routes = [
  {
    path: '',
    data: {
      title: 'AegirxCare — PUI · Stocks',
    },
    component: StockComponent,
    children: [
      { path: '', redirectTo: 'recherche', pathMatch: 'full' },
      {
        path: 'recherche',
        title: 'AegirxCare — PUI · Stock',
        data: {
          movementType: 'STOCK',
          pageTitle: 'Affichage du stock',
          pageSubtitle: 'Consultez, filtrez et tracez le stock de la PUI.',
        },
        component: RechercheComponent,
      },
      { path: '**', redirectTo: 'recherche', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'recherche', pathMatch: 'full' },
];
