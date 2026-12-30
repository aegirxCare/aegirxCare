import { Routes } from '@angular/router';
import { SortieStockComponent } from './sortie-stock.component';
import { RechercheComponent } from './containers/recherche/recherche.component';
import { ConsultationSortieComponent } from './containers/consultation-sortie/consultation-sortie.component';
import { CreationSortieComponent } from './containers/creation-sortie/creation-sortie.component';
import { EditionSortieComponent } from './containers/edition-sortie/edition-sortie.component';

export const SORTIE_STOCK_ROUTES: Routes = [
  {
    path: '',
    data: {
      title: 'AegirxCare — PUI · Sorties',
    },
    component: SortieStockComponent,
    children: [
      { path: '', redirectTo: 'recherche', pathMatch: 'full' },
      {
        path: 'recherche',
        title: 'AegirxCare — PUI · Recherche des sorties',
        data: {
          movementType: 'SORTIE',
          pageTitle: 'Recherche des sorties',
          pageSubtitle: 'Consultez, filtrez et tracez les mouvements de sortie de la PUI.',
          showCreateAction: true,
        },
        component: RechercheComponent,
      },
      {
        path: 'nouveau',
        title: 'AegirxCare — PUI · Nouvelle sortie',
        data: {
          movementType: 'SORTIE',
          pageTitle: 'Nouvelle sortie',
          pageSubtitle: 'Enregistrer une dispensation, une dotation service ou une sortie de stock.',
          showBack: true,
        },
        component: CreationSortieComponent,
      },
      {
        path: 'edition/:id',
        title: "AegirxCare — PUI · Édition d'une sortie",
        data: {
          movementType: 'SORTIE',
          pageTitle: "Édition d'une sortie",
          pageSubtitle: 'Modifier les informations du mouvement de sortie sélectionné.',
          showBack: true,
        },
        component: EditionSortieComponent,
      },
      {
        path: ':id',
        title: 'AegirxCare — PUI · Consultation de la sortie',
        data: {
          movementType: 'SORTIE',
          pageTitle: 'Consultation de la sortie',
          pageSubtitle: 'Détail complet et traçabilité du bon de sortie.',
          showBack: true,
        },
        component: ConsultationSortieComponent,
      },
      { path: '**', redirectTo: 'recherche', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'recherche', pathMatch: 'full' },
];
