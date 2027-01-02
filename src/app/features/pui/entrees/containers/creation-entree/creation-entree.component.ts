import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, firstValueFrom, of } from 'rxjs';
import { PuiStoreService } from '../../../commun/services/pui-store.service';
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
import { CreateEntreePayload, EntreeForm } from '../../models/entree.models';
import { EntreeService } from '../../services/entree.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CodeLibelleDTO } from '../../../../commun/models/data.model';
import { CommunService } from '../../../../commun/service/commun.service';
import {
  AjoutProduit,
  ProduitSelectionne,
} from '../../../../commun/components/ajout-produit/ajout-produit.component';
import { ConfirmModal } from '../../../../commun/components/confirm-modal/confirm-modal';

@Component({
  selector: 'app-creation-entree',
  imports: [FormField, FormRoot, FooterSaveAction, AjoutProduit, ConfirmModal],
  templateUrl: './creation-entree.component.html',
  styleUrl: './creation-entree.component.scss',
})
export class CreationEntreeComponent {
  private readonly communApi = inject(CommunService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly router = inject(Router);
  protected readonly puiStore = inject(PuiStoreService);
  protected readonly entreeService = inject(EntreeService);

  protected readonly loading = signal<boolean>(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly ajoutProduitOpen = signal<boolean>(false);
  protected readonly magasinConfirmOpen = signal<boolean>(false);
  protected readonly pendingMagasin = signal<string | null>(null);
  protected readonly lignesASupprimerCount = signal<number>(0);

  private previousMagasin = '';

  protected readonly counterparty = signal<string>('');
  protected readonly reason = signal<string>('Livraison fournisseur');
  protected readonly referenceDoc = signal<string>('');
  protected readonly magasins = signal<CodeLibelleDTO[]>([]);

  entreeModel = signal<EntreeForm>({
    classification: '',
    fournisseur: '',
    magasin: '',
    commentaire: '',
    motif: '',
    uniteFonctionnel: '',
    date: new Date().toISOString().slice(0, 10),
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
          await this.onSubmit(f().value());
        },
      },
    },
  );

  constructor() {
    this.communApi
      .getMagasin()
      .pipe(
        catchError(() => of<CodeLibelleDTO[]>([])),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((results) => {
        this.magasins.set(results);
      });
  }

  protected readonly reasonOptions = [
    { value: 'Livraison fournisseur', label: 'Livraison fournisseur' },
    { value: 'Réception coffre stupéfiants', label: 'Réception coffre stupéfiants' },
    { value: 'Retour de service (non ouvert)', label: 'Retour de service (non ouvert)' },
  ];

  // Créé par la suite un service qui récupère les unités fonctionnelles
  protected readonly uniteFonctionnelOptions = [
    { value: 'UF-PHARM', label: 'UF-PHARM · Pharmacie' },
    { value: 'UF-STUP', label: 'UF-STUP · Stupéfiants' },
    { value: 'UF-REA', label: 'UF-REA · Réanimation' },
    { value: 'UF-CARD', label: 'UF-CARD · Cardiologie' },
    { value: 'UF-ENDO', label: 'UF-ENDO · Endocrinologie' },
  ];

  protected openAjoutProduit(): void {
    this.ajoutProduitOpen.set(true);
  }

  protected closeAjoutProduit(): void {
    this.ajoutProduitOpen.set(false);
  }

  protected onMagasinChange(event: Event): void {
    const selectEl = event.target as HTMLSelectElement;
    const newMagasin = selectEl.value;

    if (newMagasin === this.previousMagasin) {
      return;
    }

    const prev = this.previousMagasin;
    const lignesNonConformes = this.entreeModel().ligneEntree.filter(
      (ligne) => (ligne.stockage.trim() || prev) !== newMagasin.trim(),
    );

    if (lignesNonConformes.length === 0) {
      this.previousMagasin = newMagasin;
      return;
    }

    selectEl.value = prev;
    this.entreeModel.update((current) => ({ ...current, magasin: prev }));
    this.pendingMagasin.set(newMagasin);
    this.lignesASupprimerCount.set(lignesNonConformes.length);
    this.magasinConfirmOpen.set(true);
  }

  protected cancelMagasinChange(): void {
    this.pendingMagasin.set(null);
    this.lignesASupprimerCount.set(0);
    this.magasinConfirmOpen.set(false);
  }

  protected confirmMagasinChange(): void {
    const nextMagasin = this.pendingMagasin();
    if (nextMagasin === null) {
      this.cancelMagasinChange();
      return;
    }

    const prev = this.previousMagasin;
    this.entreeModel.update((current) => ({
      ...current,
      magasin: nextMagasin,
      ligneEntree: current.ligneEntree
        .filter((ligne) => (ligne.stockage.trim() || prev) === nextMagasin.trim())
        .map((ligne, i) => ({ ...ligne, numeroLigne: i + 1 })),
    }));

    this.previousMagasin = nextMagasin;
    this.pendingMagasin.set(null);
    this.lignesASupprimerCount.set(0);
    this.magasinConfirmOpen.set(false);
  }

  protected addNewLigneEntree(): void {
    this.entreeModel.update((current) => ({
      ...current,
      ligneEntree: [
        ...current.ligneEntree,
        {
          numeroLigne: current.ligneEntree.length + 1,
          produit: '',
          quantite: 0,
          quantiteStock: null,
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

  protected readonly reversedLignes = computed(() =>
    Array.from(this.entreeForm.ligneEntree, (ligne, index) => ({ ligne, index })).reverse(),
  );

  async onSubmit(value: EntreeForm): Promise<void> {
    this.errorMessage.set(null);
    const payload = this.toApiParams(value);

    try {
      const created = await firstValueFrom(this.entreeService.save(payload));
      await this.router.navigate(['/pui/entrees', created.id]);
    } catch (err) {
      if (err instanceof HttpErrorResponse) {
        const message =
          (typeof err.error === 'object' && err.error?.detail) ||
          (typeof err.error === 'object' && err.error?.message) ||
          'Erreur lors de l’enregistrement de l’entrée.';
        this.errorMessage.set(message);
      } else {
        this.errorMessage.set('Erreur lors de l’enregistrement de l’entrée.');
      }
    }
  }

  private toApiParams(c: EntreeForm): CreateEntreePayload {
    return {
      dateEntree: this.toLocalDateTimeString(c.date),
      fournisseur: c.fournisseur.trim(),
      motif: c.motif.trim(),
      magasin: c.magasin.trim() || null,
      uf: c.uniteFonctionnel.trim() || null,
      commentaire: c.commentaire.trim() || null,
      statut: 'BROUILLON',
      lignesEntree: c.ligneEntree.map((ligne, index) => {
        const rawProduit = ligne.produit.trim();
        return {
          numeroLigne: ligne.numeroLigne || index + 1,
          produitCodeUcd: rawProduit || null,
          produitDci: rawProduit || null,
          quantite: ligne.quantite ?? 1,
          stockage: (ligne.stockage || c.magasin).trim() || null,
          codeUf: (ligne.codeUf || c.uniteFonctionnel).trim() || null,
        };
      }),
    };
  }

  private toLocalDateTimeString(value: Date | string | null): string | null {
    if (!value) {
      return null;
    }
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) {
        return null;
      }
      if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
        return `${trimmed}T00:00:00`;
      }
      return trimmed.replace(/(\.\d+)?(Z|[+-]\d{2}:\d{2})$/, '');
    }
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${value.getFullYear()}-${pad(value.getMonth() + 1)}-${pad(value.getDate())}T${pad(value.getHours())}:${pad(value.getMinutes())}:${pad(value.getSeconds())}`;
  }

  protected onProduitsAjoutes(produits: ProduitSelectionne[]): void {
    if (!produits.length) {
      return;
    }

    this.entreeModel.update((current) => {
      const lignes = [...current.ligneEntree];

      for (const item of produits) {
        const codeProduit = item.produit.code;
        const existingIndex = lignes.findIndex(
          (l) => l.produit.trim().toLowerCase() === codeProduit.trim().toLowerCase(),
        );

        if (existingIndex !== -1) {
          const existing = lignes[existingIndex];
          lignes[existingIndex] = {
            ...existing,
            quantite: (existing.quantite ?? 0) + item.quantite,
            quantiteStock: item.quantiteStock,
          };
        } else {
          lignes.push({
            numeroLigne: lignes.length + 1,
            produit: codeProduit,
            quantite: item.quantite,
            quantiteStock: item.quantiteStock,
            stockage: current.magasin,
            codeUf: current.uniteFonctionnel,
          });
        }
      }

      return {
        ...current,
        ligneEntree: lignes.map((ligne, i) => ({ ...ligne, numeroLigne: i + 1 })),
      };
    });
  }
}
