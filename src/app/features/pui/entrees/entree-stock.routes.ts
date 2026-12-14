import { Routes } from '@angular/router';
import { EntreeStockComponent } from './entree-stock.component';
import { RechercheComponent } from './containers/recherche/recherche.component';
import { ConsultationEntreeComponent } from './containers/consultation-entree/consultation-entree.component';
import { CreationEntreeComponent } from './containers/creation-entree/creation-entree.component';
import { EditionEntreeComponent } from './containers/edition-entree/edition-entree.component';

export const ENTREE_STOCK_ROUTES: Routes = [
  {
    path: '',
    data: {
      title: 'AegirxCare — PUI · Entrées',
    },
    component: EntreeStockComponent,
    children: [
      { path: '', redirectTo: 'recherche', pathMatch: 'full' },
      {
        path: 'recherche',
        title: 'AegirxCare — PUI · Recherche des entrées',
        data: {
          movementType: 'ENTREE',
          pageTitle: 'Recherche des entrées',
          pageSubtitle: 'Consultez, filtrez et tracez les mouvements d’entrée de la PUI.',
          showCreateAction: true,
        },
        component: RechercheComponent,
      },
      {
        path: 'nouveau',
        title: 'AegirxCare — PUI · Nouvelle entrée',
        data: {
          movementType: 'ENTREE',
          pageTitle: 'Nouvelle entrée',
          pageSubtitle: 'Enregistrer une réception fournisseur ou un retour de service en stock.',
          showBack: true,
        },
        component: CreationEntreeComponent,
      },
      {
        path: 'edition/:id',
        title: "AegirxCare — PUI · Édition d'une entrée",
        data: {
          movementType: 'ENTREE',
          pageTitle: "Édition d'une entrée",
          pageSubtitle: 'Modifier les informations du mouvement d’entrée sélectionné.',
          showBack: true,
        },
        component: EditionEntreeComponent,
      },
      {
        path: ':id',
        title: "AegirxCare — PUI · Consultation de l'entrée",
        data: {
          movementType: 'ENTREE',
          pageTitle: "Consultation de l'entrée",
          pageSubtitle: 'Détail complet et traçabilité du bon d’entrée.',
          showBack: true,
        },
        component: ConsultationEntreeComponent,
      },
      { path: '**', redirectTo: 'recherche', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'recherche', pathMatch: 'full' },
];
