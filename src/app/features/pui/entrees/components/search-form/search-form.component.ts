import { Component, computed, DestroyRef, inject, input, output, signal } from '@angular/core';
import { SkeletonComponent } from '../../../../commun/components/skeleton/skeleton.component';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { CodeLibelleDTO } from '../../../../commun/models/data.model';
import { CommunService } from '../../../../commun/service/commun.service';

export type NarcoticFilter = 'all' | 'only' | 'exclude';

export interface EntreeSearchCriteria {
  numeroEntree: string;
  counterparty: string;
  query: string;
  magasin: string;
  uf: string;
  statut: string;
  reason: string;
  narcotic: NarcoticFilter;
  dateFrom: string;
  dateTo: string;
}

export const INITIAL_ENTREE_SEARCH_CRITERIA: EntreeSearchCriteria = {
  numeroEntree: '',
  counterparty: '',
  query: '',
  magasin: '',
  uf: '',
  statut: 'all',
  reason: 'all',
  narcotic: 'all',
  dateFrom: '',
  dateTo: '',
};

export interface ActiveCriterionBadge {
  key: keyof EntreeSearchCriteria;
  label: string;
  value: string;
  mono?: boolean;
}

@Component({
  selector: 'app-search-form',
  imports: [SkeletonComponent],
  templateUrl: './search-form.component.html',
  styleUrl: './search-form.component.scss',
})
export class SearchFormComponent {
  private readonly communApi = inject(CommunService);
  private readonly destroyRef = inject(DestroyRef);

  readonly title = input<string>('Recherche d’une entrée de stock');
  readonly resultCount = input<number | null>(null);
  readonly loading = input<boolean>(false);

  readonly criteriaChange = output<EntreeSearchCriteria>();
  readonly searched = output<EntreeSearchCriteria>();

  protected readonly collapse = signal<boolean>(false);
  protected readonly criteria = signal<EntreeSearchCriteria>({ ...INITIAL_ENTREE_SEARCH_CRITERIA });
  protected readonly magasins = signal<CodeLibelleDTO[]>([]);
  
  protected readonly statutOptions = [
    { value: 'all', label: 'Tous les statuts' },
    { value: 'BROUILLON', label: 'Brouillon' },
    { value: 'PARTIELLE', label: 'Réception partielle' },
    { value: 'RECEPTIONNEE', label: 'Réceptionnée' },
    { value: 'ANNULEE', label: 'Annulée' },
  ];

  protected readonly reasonOptions = [
    { value: 'all', label: 'Tous les motifs' },
    { value: 'Livraison fournisseur', label: 'Livraison fournisseur' },
    { value: 'Réception coffre stupéfiants', label: 'Réception coffre stupéfiants' },
    { value: 'Retour de service (non ouvert)', label: 'Retour de service (non ouvert)' },
  ];

  private readonly narcoticLabels: Record<NarcoticFilter, string> = {
    all: 'Tous les produits',
    only: 'Stupéfiants uniquement',
    exclude: 'Hors stupéfiants',
  };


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

  protected readonly activeCriteria = computed<ActiveCriterionBadge[]>(() => {
    const criteria = this.criteria();
    const items: ActiveCriterionBadge[] = [];

    if (criteria.numeroEntree.trim()) {
      items.push({
        key: 'numeroEntree',
        label: 'N° entrée',
        value: criteria.numeroEntree.trim(),
        mono: true,
      });
    }
    if (criteria.counterparty.trim()) {
      items.push({
        key: 'counterparty',
        label: 'Fournisseur',
        value: criteria.counterparty.trim(),
      });
    }
    if (criteria.query.trim()) {
      items.push({ key: 'query', label: 'Produit / UCD', value: criteria.query.trim() });
    }
    if (criteria.magasin.trim()) {
      items.push({ key: 'magasin', label: 'Magasin', value: criteria.magasin.trim() });
    }
    if (criteria.uf.trim()) {
      items.push({ key: 'uf', label: 'UF', value: criteria.uf.trim(), mono: true });
    }
    if (criteria.statut !== 'all') {
      const label =
        this.statutOptions.find((o) => o.value === criteria.statut)?.label ?? criteria.statut;
      items.push({ key: 'statut', label: 'Statut', value: label });
    }
    if (criteria.reason !== 'all') {
      items.push({ key: 'reason', label: 'Motif', value: criteria.reason });
    }
    if (criteria.narcotic !== 'all') {
      items.push({
        key: 'narcotic',
        label: 'Classification',
        value: this.narcoticLabels[criteria.narcotic],
      });
    }
    if (criteria.dateFrom) {
      items.push({ key: 'dateFrom', label: 'Du', value: criteria.dateFrom, mono: true });
    }
    if (criteria.dateTo) {
      items.push({ key: 'dateTo', label: 'Au', value: criteria.dateTo, mono: true });
    }

    return items;
  });

  protected readonly activeCount = computed(() => this.activeCriteria().length);

  protected isCollapse(): void {
    this.collapse.update((value) => !value);
  }

  protected updateField<K extends keyof EntreeSearchCriteria>(
    key: K,
    value: EntreeSearchCriteria[K],
  ): void {
    this.criteria.update((current) => ({ ...current, [key]: value }));
    this.criteriaChange.emit(this.criteria());
  }

  protected clearField(key: keyof EntreeSearchCriteria): void {
    this.criteria.update((current) => ({
      ...current,
      [key]: INITIAL_ENTREE_SEARCH_CRITERIA[key],
    }));
    const updated = this.criteria();
    this.criteriaChange.emit(updated);
    this.searched.emit(updated);
  }

  protected reset(): void {
    const empty: EntreeSearchCriteria = { ...INITIAL_ENTREE_SEARCH_CRITERIA };
    this.criteria.set(empty);
    this.criteriaChange.emit(empty);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.collapse.update((value) => !value);
    this.searched.emit(this.criteria());
  }
}
