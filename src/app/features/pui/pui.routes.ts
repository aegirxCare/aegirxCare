import { Routes } from '@angular/router';

export const PUI_ROUTES: Routes = [
  { path: '', redirectTo: 'stocks', pathMatch: 'full' },
  {
    path: 'validation',
    title: 'AegirxCare — PUI · File de validation',
    loadComponent: () =>
      import('./pages/pui-validation/pui-validation.component').then((m) => m.PuiValidation),
  },
  {
    path: 'validation/nouveau',
    title: 'AegirxCare — PUI · Nouvelle demande de validation',
    loadComponent: () =>
      import('./pages/pui-validation-form/pui-validation-form.component').then(
        (m) => m.PuiValidationForm,
      ),
  },
  {
    path: 'validation/:id',
    title: 'AegirxCare — PUI · Analyse pharmaceutique',
    loadComponent: () =>
      import('./pages/pui-validation-detail/pui-validation-detail.component').then(
        (m) => m.PuiValidationDetail,
      ),
  },
  {
    path: 'stocks',
    title: 'AegirxCare — PUI · Stocks & Lots',
    loadComponent: () =>
      import('./pages/pui-stocks/pui-stocks.component').then((m) => m.PuiStocks),
  },
  {
    path: 'stocks/nouveau',
    title: 'AegirxCare — PUI · Nouveau produit',
    loadComponent: () =>
      import('./pages/pui-stock-form/pui-stock-form.component').then((m) => m.PuiStockForm),
  },
  {
    path: 'stocks/:id',
    title: 'AegirxCare — PUI · Fiche produit',
    loadComponent: () =>
      import('./pages/pui-stock-detail/pui-stock-detail.component').then((m) => m.PuiStockDetail),
  },
  {
    path: 'entrees',
    title: 'AegirxCare — PUI · Entrées',
    data: { movementType: 'ENTREE' },
    loadComponent: () =>
      import('./pages/pui-movements/pui-movements.component').then((m) => m.PuiMovements),
  },
  {
    path: 'entrees/nouveau',
    title: 'AegirxCare — PUI · Nouvelle entrée',
    data: { movementType: 'ENTREE' },
    loadComponent: () =>
      import('./pages/pui-movement-form/pui-movement-form.component').then(
        (m) => m.PuiMovementForm,
      ),
  },
  {
    path: 'entrees/:id',
    title: 'AegirxCare — PUI · Bon d’entrée',
    loadComponent: () =>
      import('./pages/pui-movement-detail/pui-movement-detail.component').then(
        (m) => m.PuiMovementDetail,
      ),
  },
  {
    path: 'sorties',
    title: 'AegirxCare — PUI · Sorties',
    data: { movementType: 'SORTIE' },
    loadComponent: () =>
      import('./pages/pui-movements/pui-movements.component').then((m) => m.PuiMovements),
  },
  {
    path: 'sorties/nouveau',
    title: 'AegirxCare — PUI · Nouvelle sortie',
    data: { movementType: 'SORTIE' },
    loadComponent: () =>
      import('./pages/pui-movement-form/pui-movement-form.component').then(
        (m) => m.PuiMovementForm,
      ),
  },
  {
    path: 'sorties/:id',
    title: 'AegirxCare — PUI · Bon de sortie',
    loadComponent: () =>
      import('./pages/pui-movement-detail/pui-movement-detail.component').then(
        (m) => m.PuiMovementDetail,
      ),
  },
  {
    path: 'ruptures',
    title: 'AegirxCare — PUI · Ruptures & Péremptions',
    loadComponent: () =>
      import('./pages/pui-ruptures/pui-ruptures.component').then((m) => m.PuiRuptures),
  },
  {
    path: 'risques',
    title: 'AegirxCare — PUI · Stupéfiants & LASA',
    loadComponent: () =>
      import('./pages/pui-risques/pui-risques.component').then((m) => m.PuiRisques),
  },
];
