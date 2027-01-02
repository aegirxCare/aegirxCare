import { Component, DestroyRef, computed, inject, input, output, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { CodeLibelleDTO } from '../../../../commun/models/data.model';
import { CommunService } from '../../../../commun/service/commun.service';

export type NarcoticFilter = 'all' | 'only' | 'exclude';

export interface StockSearchCriteria {
  numeroSortie: string;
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

export const INITIAL_STOCK_SEARCH_CRITERIA: StockSearchCriteria = {
  numeroSortie: '',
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
  key: keyof StockSearchCriteria;
  label: string;
  value: string;
  mono?: boolean;
}

@Component({
  selector: 'app-search-form',
  templateUrl: './search-form.component.html',
  styleUrl: './search-form.component.scss',
})
export class SearchFormComponent {
  private readonly communApi = inject(CommunService);
  private readonly destroyRef = inject(DestroyRef);

  readonly title = input<string>('Recherche de produit en stock');
  readonly resultCount = input<number | null>(null);
  readonly loading = input<boolean>(false);

  readonly criteriaChange = output<StockSearchCriteria>();
  readonly searched = output<StockSearchCriteria>();

  protected readonly collapse = signal<boolean>(false);
  protected readonly criteria = signal<StockSearchCriteria>({ ...INITIAL_STOCK_SEARCH_CRITERIA });
  protected readonly magasins = signal<CodeLibelleDTO[]>([]);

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
    const c = this.criteria();
    const items: ActiveCriterionBadge[] = [];

    if (c.query.trim()) {
      items.push({ key: 'query', label: 'Produit / UCD', value: c.query.trim() });
    }
    if (c.magasin.trim()) {
      const selected = this.magasins().find((m) => m.code === c.magasin);
      items.push({
        key: 'magasin',
        label: 'Magasin',
        value: selected ? `${selected.code} · ${selected.libelle}` : c.magasin.trim(),
      });
    }
    return items;
  });

  protected readonly activeCount = computed(() => this.activeCriteria().length);

  protected isCollapse(): void {
    this.collapse.update((value) => !value);
  }

  protected updateField<K extends keyof StockSearchCriteria>(
    key: K,
    value: StockSearchCriteria[K],
  ): void {
    this.criteria.update((current) => ({ ...current, [key]: value }));
    this.criteriaChange.emit(this.criteria());
  }

  protected clearField(key: keyof StockSearchCriteria): void {
    this.criteria.update((current) => ({
      ...current,
      [key]: INITIAL_STOCK_SEARCH_CRITERIA[key],
    }));
    const updated = this.criteria();
    this.criteriaChange.emit(updated);
    this.searched.emit(updated);
  }

  protected reset(): void {
    const empty: StockSearchCriteria = { ...INITIAL_STOCK_SEARCH_CRITERIA };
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
