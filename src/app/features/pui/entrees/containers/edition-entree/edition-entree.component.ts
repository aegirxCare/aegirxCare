import { DatePipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { catchError, firstValueFrom, map, of, switchMap, tap } from 'rxjs';
import { SkeletonComponent } from '../../../../commun/components/skeleton/skeleton.component';
import {
  CreateEntreePayload,
  EntreeDto,
  LigneEntreeDto,
} from '../../models/entree.models';
import { EntreeService } from '../../services/entree.service';

interface EditableLigneEntree {
  id: number | null;
  numeroLigne: number;
  produitId: number | null;
  produitInput: string;
  produitLabel: string;
  produitCodeUcd: string | null;
  produitUnite: string | null;
  quantite: number;
  stockage: string;
  codeUf: string;
}

@Component({
  selector: 'app-edition-entree',
  imports: [DatePipe, RouterLink, SkeletonComponent],
  templateUrl: './edition-entree.component.html',
  styleUrl: './edition-entree.component.scss',
})
export class EditionEntreeComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly entreeApi = inject(EntreeService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly loading = signal<boolean>(true);
  protected readonly submitting = signal<boolean>(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly entree = signal<EntreeDto | undefined>(undefined);

  // Champs éditables de l'entête
  protected readonly fournisseur = signal<string>('');
  protected readonly motif = signal<string>('');
  protected readonly magasin = signal<string>('');
  protected readonly uf = signal<string>('');
  protected readonly dateEntree = signal<string>('');
  protected readonly statut = signal<string>('BROUILLON');
  protected readonly commentaire = signal<string>('');

  // Lignes éditables
  protected readonly lignes = signal<EditableLigneEntree[]>([]);

  protected readonly reasonOptions = [
    { value: 'Livraison fournisseur', label: 'Livraison fournisseur' },
    { value: 'Réception coffre stupéfiants', label: 'Réception coffre stupéfiants' },
    { value: 'Retour de service (non ouvert)', label: 'Retour de service (non ouvert)' },
  ];

  protected readonly magasinOptions = [
    { value: 'PUI Centrale', label: 'PUI Centrale' },
    { value: 'Coffre Stupéfiants', label: 'Coffre Stupéfiants' },
    { value: 'Chambre froide 2–8°C', label: 'Chambre froide 2–8°C' },
    { value: 'Zone Haut Risque', label: 'Zone Haut Risque' },
  ];

  protected readonly uniteFonctionnelOptions = [
    { value: 'UF-PHARM', label: 'UF-PHARM · Pharmacie' },
    { value: 'UF-STUP', label: 'UF-STUP · Stupéfiants' },
    { value: 'UF-REA', label: 'UF-REA · Réanimation' },
    { value: 'UF-CARD', label: 'UF-CARD · Cardiologie' },
    { value: 'UF-ENDO', label: 'UF-ENDO · Endocrinologie' },
  ];

  protected readonly statutOptions = [
    { value: 'BROUILLON', label: 'Brouillon' },
    { value: 'PARTIELLE', label: 'Réception partielle' },
    { value: 'RECEPTIONNEE', label: 'Réceptionnée' },
    { value: 'ANNULEE', label: 'Annulée' },
  ];

  // Règles métier PUI selon le statut persisté du bon
  protected readonly persistedStatut = computed(
    () => this.entree()?.statut?.trim().toUpperCase() ?? 'BROUILLON',
  );
  protected readonly isAnnulee = computed(() => this.persistedStatut() === 'ANNULEE');
  protected readonly isReceptionnee = computed(() => this.persistedStatut() === 'RECEPTIONNEE');
  protected readonly canEditFull = computed(() => !this.isAnnulee() && !this.isReceptionnee());
  protected readonly canEditCommentaire = computed(() => !this.isAnnulee());

  constructor() {
    this.route.paramMap
      .pipe(
        map((params) => Number(params.get('id'))),
        tap(() => {
          this.loading.set(true);
          this.errorMessage.set(null);
        }),
        switchMap((id) => {
          if (!Number.isInteger(id) || id <= 0) {
            return of(undefined);
          }
          return this.entreeApi.getById(id).pipe(catchError(() => of(undefined)));
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((value) => {
        this.entree.set(value);
        if (value) {
          this.hydrateForm(value);
        }
        this.loading.set(false);
      });
  }

  protected hasOption(options: { value: string }[], value: string): boolean {
    return !value || options.some((opt) => opt.value === value);
  }

  protected addLigne(): void {
    if (!this.canEditFull()) {
      return;
    }
    this.lignes.update((current) => [
      ...current,
      {
        id: null,
        numeroLigne: current.length + 1,
        produitId: null,
        produitInput: '',
        produitLabel: '',
        produitCodeUcd: null,
        produitUnite: null,
        quantite: 1,
        stockage: this.magasin(),
        codeUf: this.uf(),
      },
    ]);
  }

  protected removeLigne(index: number): void {
    if (!this.canEditFull()) {
      return;
    }
    this.lignes.update((current) =>
      current
        .filter((_, i) => i !== index)
        .map((ligne, i) => ({ ...ligne, numeroLigne: i + 1 })),
    );
  }

  protected updateLigne<K extends keyof EditableLigneEntree>(
    index: number,
    field: K,
    value: EditableLigneEntree[K],
  ): void {
    this.lignes.update((current) =>
      current.map((ligne, i) => (i === index ? { ...ligne, [field]: value } : ligne)),
    );
  }

  protected statutLabel(statut: string): string {
    return this.statutOptions.find((o) => o.value === statut?.toUpperCase())?.label ?? statut;
  }

  protected statutBadgeClass(statut: string): string {
    switch (statut?.toUpperCase()) {
      case 'RECEPTIONNEE':
        return 'badge-success badge-outline';
      case 'PARTIELLE':
        return 'badge-warning badge-outline';
      case 'ANNULEE':
        return 'badge-error badge-outline';
      default:
        return 'badge-ghost';
    }
  }

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    const current = this.entree();
    if (!current || this.isAnnulee() || this.submitting()) {
      return;
    }

    this.errorMessage.set(null);

    if (this.canEditFull()) {
      if (!this.fournisseur().trim()) {
        this.errorMessage.set('Le fournisseur est obligatoire.');
        return;
      }
      if (!this.motif().trim()) {
        this.errorMessage.set('Le motif est obligatoire.');
        return;
      }
      if (this.lignes().length === 0) {
        this.errorMessage.set('Au moins une ligne de produit est obligatoire.');
        return;
      }
      const invalidLigne = this.lignes().find(
        (l) => (l.id === null && !l.produitInput.trim()) || !l.quantite || l.quantite < 1,
      );
      if (invalidLigne) {
        this.errorMessage.set(
          'Chaque ligne doit avoir un produit renseigné et une quantité supérieure ou égale à 1.',
        );
        return;
      }
    }

    const payload: CreateEntreePayload = {
      dateEntree: this.toLocalDateTimeString(this.dateEntree(), current.dateEntree),
      fournisseur: this.fournisseur().trim(),
      motif: this.motif().trim(),
      magasin: this.magasin().trim() || null,
      uf: this.uf().trim() || null,
      commentaire: this.commentaire().trim() || null,
      statut: this.statut(),
      lignesEntree: this.lignes().map((ligne, index) => ({
        id: ligne.id,
        numeroLigne: index + 1,
        produitId: ligne.produitId,
        produitCodeUcd: ligne.id === null ? ligne.produitInput.trim() || null : ligne.produitCodeUcd,
        produitDci: ligne.id === null ? ligne.produitInput.trim() || null : null,
        quantite: ligne.quantite,
        stockage: ligne.stockage.trim() || null,
        codeUf: ligne.codeUf.trim() || null,
      })),
    };

    this.submitting.set(true);
    try {
      const updated = await firstValueFrom(this.entreeApi.update(current.id, payload));
      await this.router.navigate(['/pui/entrees', updated.id]);
    } catch (err) {
      if (err instanceof HttpErrorResponse) {
        const message =
          (typeof err.error === 'object' && err.error?.message) ||
          (typeof err.error === 'object' && err.error?.detail) ||
          'Erreur lors de la mise à jour du bon d’entrée.';
        this.errorMessage.set(message);
      } else {
        this.errorMessage.set('Erreur lors de la mise à jour du bon d’entrée.');
      }
    } finally {
      this.submitting.set(false);
    }
  }

  private hydrateForm(value: EntreeDto): void {
    this.fournisseur.set(value.fournisseur ?? '');
    this.motif.set(value.motif ?? '');
    this.magasin.set(value.magasin ?? '');
    this.uf.set(value.uf ?? '');
    this.dateEntree.set(value.dateEntree ? value.dateEntree.slice(0, 10) : '');
    this.statut.set(value.statut ?? 'BROUILLON');
    this.commentaire.set(value.commentaire ?? '');

    const mappedLignes: EditableLigneEntree[] = (value.lignesEntree ?? []).map(
      (ligne: LigneEntreeDto, index: number) => ({
        id: ligne.id,
        numeroLigne: ligne.numeroLigne || index + 1,
        produitId: ligne.produitId,
        produitInput: ligne.produitLibelleTallman || ligne.produitDci || '',
        produitLabel: ligne.produitLibelleTallman || ligne.produitDci || '—',
        produitCodeUcd: ligne.produitCodeUcd,
        produitUnite: ligne.produitUnite,
        quantite: ligne.quantite,
        stockage: ligne.stockage ?? '',
        codeUf: ligne.codeUf ?? '',
      }),
    );
    this.lignes.set(mappedLignes);
  }

  private toLocalDateTimeString(dateInput: string, fallbackIso: string): string | null {
    const trimmed = dateInput.trim();
    if (!trimmed) {
      return fallbackIso ? fallbackIso.replace(/(\.\d+)?(Z|[+-]\d{2}:\d{2})$/, '') : null;
    }
    if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
      const timePart = fallbackIso && fallbackIso.length >= 19 ? fallbackIso.slice(11, 19) : '00:00:00';
      return `${trimmed}T${timePart}`;
    }
    return trimmed.replace(/(\.\d+)?(Z|[+-]\d{2}:\d{2})$/, '');
  }
}
