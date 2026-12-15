import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { PuiStoreService } from '../../../commun/services/pui-store.service';
import { NarcoticFilter } from '../../components/search-form/search-form.component';
import {
  applyEach,
  form,
  FormField,
  FormRoot,
  min,
  minLength,
  required,
} from '@angular/forms/signals';
import { FooterSaveAction } from '../../../../commun/components/footer-save-action/footer-save-action.component';

interface EntreeForm {
  classification: string;
  fournisseur: string;
  magasin: string;
  commentaire: string;
  commande: string;
  motif: string;
  uniteFonctionnel: string;
  date: Date | null;
  ligneEntree: LigneEntree[];
}

interface LigneEntree {
  numeroLigne: number;
  produit: string;
  quantite: number | null;
  stockage: string;
  codeUf: string;
}

@Component({
  selector: 'app-creation-entree',
  imports: [FormField, FormRoot, FooterSaveAction],
  templateUrl: './creation-entree.component.html',
  styleUrl: './creation-entree.component.scss',
})
export class CreationEntreeComponent {
  private readonly router = inject(Router);
  protected readonly puiStore = inject(PuiStoreService);

  protected readonly loading = signal<boolean>(false);

  protected readonly counterparty = signal<string>('');
  protected readonly reason = signal<string>('Livraison fournisseur');
  protected readonly referenceDoc = signal<string>('');

  entreeModel = signal<EntreeForm>({
    classification: '',
    fournisseur: '',
    magasin: '',
    commentaire: '',
    commande: '',
    motif: '',
    uniteFonctionnel: '',
    date: new Date(),
    ligneEntree: [],
  });

  entreeForm = form(
    this.entreeModel,
    (schemaPath) => {
      required(schemaPath.fournisseur, { message: 'Le fournisseur est obligatoire.' });
      required(schemaPath.magasin, { message: 'Le magasin est obligatoire.' });
      required(schemaPath.motif, { message: 'Le motif est obligatoire.' });
      required(schemaPath.date, { message: 'La date est obligatoire.' });
      required(schemaPath.uniteFonctionnel, {
        message: 'L’unité fonctionnelle est obligatoire.',
      });
      required(schemaPath.classification, { message: 'La classification est obligatoire.' });
      minLength(schemaPath.ligneEntree, 1, {
        message: 'Au moins une ligne d’entrée doit être renseignée.',
      });

      applyEach(schemaPath.ligneEntree, (ligne) => {
        required(ligne.produit, { message: 'Le produit est obligatoire.' });
        required(ligne.quantite, { message: 'La quantité est obligatoire.' });
        min(ligne.quantite, 1, { message: 'La quantité doit être au moins égale à 1.' });
      });
    },
    {
      submission: {
        action: async (f) => {
          this.onSubmit(f().value());
        },
      },
    },
  );

  protected readonly reasonOptions = [
    { id: 1, value: 'Livraison fournisseur' },
    { id: 2, value: 'Réception coffre stupéfiants' },
    { id: 3, value: 'Retour de service (non ouvert)' },
  ];

  //Créé par la suite un service qui récupère les unité fonctionnel
  protected readonly uniteFonctionnelOptions = [
    { id: 1, value: 'Livraison fournisseur' },
    { id: 2, value: 'Réception coffre stupéfiants' },
    { id: 3, value: 'Retour de service (non ouvert)' },
  ];

  //Créé par la suite un service qui récupère les magasins
  protected readonly magasinOptions = [
    { id: 1, value: 'Livraison fournisseur' },
    { id: 2, value: 'Réception coffre stupéfiants' },
    { id: 3, value: 'Retour de service (non ouvert)' },
  ];

  // Créer par la suite un service qui récupere les commandes à réceptionner
  protected readonly commandeOptions = [
    { id: 1, value: 'Livraison fournisseur' },
    { id: 2, value: 'Réception coffre stupéfiants' },
    { id: 3, value: 'Retour de service (non ouvert)' },
  ];

  private readonly narcoticLabels: Record<NarcoticFilter, string> = {
    all: 'Tous les produits',
    only: 'Stupéfiants uniquement',
    exclude: 'Hors stupéfiants',
  };

  protected addNewLigneEntree(): void {
    this.entreeModel.update((current) => ({
      ...current,
      ligneEntree: [
        ...current.ligneEntree,
        {
          numeroLigne: current.ligneEntree.length + 1,
          produit: '',
          quantite: 0,
          stockage: current.magasin,
          codeUf: current.uniteFonctionnel,
        },
      ],
    }));
  }

  protected removeLigneEntree(index: number): void {
    this.entreeModel.update((current) => ({
      ...current,
      ligneEntree: current.ligneEntree
        .filter((_, i) => i !== index)
        .map((ligne, i) => ({ ...ligne, numeroLigne: i + 1 })),
    }));
  }

  onSubmit(value: EntreeForm) {
    console.log(this.entreeForm().value());
  }
}
