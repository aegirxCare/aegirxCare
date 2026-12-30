import { Component, computed, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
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
import { CreateSortiePayload, SortieForm } from '../../models/sortie.models';
import { SortieService } from '../../services/sortie.service';

@Component({
  selector: 'app-creation-sortie',
  imports: [FormField, FormRoot, FooterSaveAction],
  templateUrl: './creation-sortie.component.html',
  styleUrl: './creation-sortie.component.scss',
})
export class CreationSortieComponent {
  private readonly router = inject(Router);
  protected readonly puiStore = inject(PuiStoreService);
  protected readonly sortieService = inject(SortieService);

  protected readonly loading = signal<boolean>(false);
  protected readonly errorMessage = signal<string | null>(null);

  sortieModel = signal<SortieForm>({
    classification: '',
    fournisseur: '',
    magasin: '',
    commentaire: '',
    motif: '',
    uniteFonctionnel: '',
    date: new Date().toISOString().slice(0, 10),
    ligneSortie: [],
  });

  sortieForm = form(
    this.sortieModel,
    (schemaPath) => {
      required(schemaPath.fournisseur, { message: 'Le destinataire est obligatoire.' });
      required(schemaPath.magasin, { message: 'Le magasin est obligatoire.' });
      required(schemaPath.motif, { message: 'Le motif est obligatoire.' });
      required(schemaPath.date, { message: 'La date est obligatoire.' });
      required(schemaPath.uniteFonctionnel, {
        message: 'L’unité fonctionnelle est obligatoire.',
      });
      required(schemaPath.classification, { message: 'La classification est obligatoire.' });
      minLength(schemaPath.ligneSortie, 1, {
        message: 'Au moins une ligne de sortie doit être renseignée.',
      });

      applyEach(schemaPath.ligneSortie, (ligne) => {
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

  protected readonly reasonOptions = [
    { value: 'Dispensation service', label: 'Dispensation service' },
    { value: 'Délivrance stupéfiants', label: 'Délivrance stupéfiants' },
    { value: 'Urgence vitale', label: 'Urgence vitale' },
    { value: 'Dispensation nominative', label: 'Dispensation nominative' },
    { value: 'Péremption / Destruction', label: 'Péremption / Destruction' },
  ];

  protected readonly uniteFonctionnelOptions = [
    { value: 'UF-PHARM', label: 'UF-PHARM · Pharmacie' },
    { value: 'UF-STUP', label: 'UF-STUP · Stupéfiants' },
    { value: 'UF-REA', label: 'UF-REA · Réanimation' },
    { value: 'UF-CARD', label: 'UF-CARD · Cardiologie' },
    { value: 'UF-ENDO', label: 'UF-ENDO · Endocrinologie' },
  ];

  protected readonly magasinOptions = [
    { value: 'PUI Centrale', label: 'PUI Centrale' },
    { value: 'Coffre Stupéfiants', label: 'Coffre Stupéfiants' },
    { value: 'Chambre froide 2–8°C', label: 'Chambre froide 2–8°C' },
    { value: 'Zone Haut Risque', label: 'Zone Haut Risque' },
  ];

  protected addNewLigneSortie(): void {
    this.sortieModel.update((current) => ({
      ...current,
      ligneSortie: [
        ...current.ligneSortie,
        {
          numeroLigne: current.ligneSortie.length + 1,
          produit: '',
          quantite: 0,
          stockage: current.magasin,
          codeUf: current.uniteFonctionnel,
        },
      ],
    }));
  }

  protected removeLigneSortie(index: number): void {
    this.sortieModel.update((current) => ({
      ...current,
      ligneSortie: current.ligneSortie
        .filter((_, i) => i !== index)
        .map((ligne, i) => ({ ...ligne, numeroLigne: i + 1 })),
    }));
  }

  protected readonly reversedLignes = computed(() =>
    Array.from(this.sortieForm.ligneSortie, (ligne, index) => ({ ligne, index })).reverse(),
  );

  async onSubmit(value: SortieForm): Promise<void> {
    this.errorMessage.set(null);
    const payload = this.toApiParams(value);

    try {
      const created = await firstValueFrom(this.sortieService.save(payload));
      await this.router.navigate(['/pui/sorties', created.id]);
    } catch (err) {
      if (err instanceof HttpErrorResponse) {
        const message =
          (typeof err.error === 'object' && err.error?.message) ||
          (typeof err.error === 'object' && err.error?.detail) ||
          'Erreur lors de l’enregistrement de la sortie.';
        this.errorMessage.set(message);
      } else {
        this.errorMessage.set('Erreur lors de l’enregistrement de la sortie.');
      }
    }
  }

  private toApiParams(c: SortieForm): CreateSortiePayload {
    return {
      dateSortie: this.toLocalDateTimeString(c.date),
      fournisseur: c.fournisseur.trim(),
      motif: c.motif.trim(),
      magasin: c.magasin.trim() || null,
      uf: c.uniteFonctionnel.trim() || null,
      commentaire: c.commentaire.trim() || null,
      lignesSortie: c.ligneSortie.map((ligne, index) => {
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
}
