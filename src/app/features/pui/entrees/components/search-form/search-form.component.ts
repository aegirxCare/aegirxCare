import { Component, computed, input, output, signal } from '@angular/core';
import { SkeletonComponent } from '../../../../commun/components/skeleton/skeleton.component';

export type NarcoticFilter = 'all' | 'only' | 'exclude';

export interface EntreeSearchCriteria {
  query: string;
  lotNumber: string;
  referenceDoc: string;
  counterparty: string;
  reason: string;
  narcotic: NarcoticFilter;
  dateFrom: string;
  dateTo: string;
}

export const INITIAL_ENTREE_SEARCH_CRITERIA: EntreeSearchCriteria = {
  query: '',
  lotNumber: '',
  referenceDoc: '',
  counterparty: '',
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
  readonly title = input<string>('Recherche d’une entrée de stock');
  readonly resultCount = input<number | null>(null);
  readonly loading = input<boolean>(false);

  readonly criteriaChange = output<EntreeSearchCriteria>();
  readonly searched = output<EntreeSearchCriteria>();

  protected readonly collapse = signal<boolean>(false);
  protected readonly criteria = signal<EntreeSearchCriteria>({ ...INITIAL_ENTREE_SEARCH_CRITERIA });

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

  protected readonly activeCriteria = computed<ActiveCriterionBadge[]>(() => {
    const c = this.criteria();
    const items: ActiveCriterionBadge[] = [];

    if (c.query.trim()) {
      items.push({ key: 'query', label: 'Produit / UCD', value: c.query.trim() });
    }
    if (c.lotNumber.trim()) {
      items.push({ key: 'lotNumber', label: 'N° de lot', value: c.lotNumber.trim(), mono: true });
    }
    if (c.referenceDoc.trim()) {
      items.push({
        key: 'referenceDoc',
        label: 'N° BL / Doc',
        value: c.referenceDoc.trim(),
        mono: true,
      });
    }
    if (c.counterparty.trim()) {
      items.push({ key: 'counterparty', label: 'Fournisseur', value: c.counterparty.trim() });
    }
    if (c.reason !== 'all') {
      items.push({ key: 'reason', label: 'Motif', value: c.reason });
    }
    if (c.narcotic !== 'all') {
      items.push({
        key: 'narcotic',
        label: 'Classification',
        value: this.narcoticLabels[c.narcotic],
      });
    }
    if (c.dateFrom) {
      items.push({ key: 'dateFrom', label: 'Du', value: c.dateFrom, mono: true });
    }
    if (c.dateTo) {
      items.push({ key: 'dateTo', label: 'Au', value: c.dateTo, mono: true });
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
    this.searched.emit(empty);
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    this.collapse.update((value) => !value);
    this.searched.emit(this.criteria());
  }
}
