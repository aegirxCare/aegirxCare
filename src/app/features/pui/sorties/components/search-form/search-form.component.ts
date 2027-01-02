import { Component, computed, DestroyRef, inject, input, output, signal } from '@angular/core';
import { SkeletonComponent } from '../../../../commun/components/skeleton/skeleton.component';
import { CodeLibelleDTO } from '../../../../commun/models/data.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { catchError, of } from 'rxjs';
import { CommunService } from '../../../../commun/service/commun.service';

export type NarcoticFilter = 'all' | 'only' | 'exclude';

export interface SortieSearchCriteria {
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

export const INITIAL_SORTIE_SEARCH_CRITERIA: SortieSearchCriteria = {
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
  key: keyof SortieSearchCriteria;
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

  readonly title = input<string>('Recherche d’une sortie de stock');
  readonly resultCount = input<number | null>(null);
  readonly loading = input<boolean>(false);

  readonly criteriaChange = output<SortieSearchCriteria>();
  readonly searched = output<SortieSearchCriteria>();
  protected readonly magasins = signal<CodeLibelleDTO[]>([]);

  protected readonly collapse = signal<boolean>(false);
  protected readonly criteria = signal<SortieSearchCriteria>({ ...INITIAL_SORTIE_SEARCH_CRITERIA });

  protected readonly statutOptions = [
    { value: 'all', label: 'Tous les statuts' },
    { value: 'BROUILLON', label: 'Brouillon' },
    { value: 'PARTIELLE', label: 'Sortie partielle' },
    { value: 'VALIDEE', label: 'Validée' },
    { value: 'ANNULEE', label: 'Annulée' },
  ];

  protected readonly reasonOptions = [
    { value: 'all', label: 'Tous les motifs' },
    { value: 'Dispensation service', label: 'Dispensation service' },
    { value: 'Délivrance stupéfiants', label: 'Délivrance stupéfiants' },
    { value: 'Urgence vitale', label: 'Urgence vitale' },
    { value: 'Dispensation nominative', label: 'Dispensation nominative' },
    { value: 'Péremption / Destruction', label: 'Péremption / Destruction' },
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
    const c = this.criteria();
    const items: ActiveCriterionBadge[] = [];

    if (c.numeroSortie.trim()) {
      items.push({
        key: 'numeroSortie',
        label: 'N° sortie',
        value: c.numeroSortie.trim(),
        mono: true,
      });
    }
    if (c.counterparty.trim()) {
      items.push({ key: 'counterparty', label: 'Destinataire', value: c.counterparty.trim() });
    }
    if (c.query.trim()) {
      items.push({ key: 'query', label: 'Produit / UCD', value: c.query.trim() });
    }
    if (c.magasin.trim()) {
      items.push({ key: 'magasin', label: 'Magasin', value: c.magasin.trim() });
    }
    if (c.uf.trim()) {
      items.push({ key: 'uf', label: 'UF', value: c.uf.trim(), mono: true });
    }
    if (c.statut !== 'all') {
      const label = this.statutOptions.find((o) => o.value === c.statut)?.label ?? c.statut;
      items.push({ key: 'statut', label: 'Statut', value: label });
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

  protected updateField<K extends keyof SortieSearchCriteria>(
    key: K,
    value: SortieSearchCriteria[K],
  ): void {
    this.criteria.update((current) => ({ ...current, [key]: value }));
    this.criteriaChange.emit(this.criteria());
  }

  protected clearField(key: keyof SortieSearchCriteria): void {
    this.criteria.update((current) => ({
      ...current,
      [key]: INITIAL_SORTIE_SEARCH_CRITERIA[key],
    }));
    const updated = this.criteria();
    this.criteriaChange.emit(updated);
    this.searched.emit(updated);
  }

  protected reset(): void {
    const empty: SortieSearchCriteria = { ...INITIAL_SORTIE_SEARCH_CRITERIA };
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
