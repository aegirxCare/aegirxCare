import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, of, switchMap, tap } from 'rxjs';
import {
  INITIAL_SORTIE_SEARCH_CRITERIA,
  SearchFormComponent,
  SortieSearchCriteria,
} from '../../components/search-form/search-form.component';
import { ResultComponent } from '../../components/result/result.component';
import { SortieCriteriaParams, SortieDto } from '../../models/sortie.models';
import { SortieService } from '../../services/sortie.service';

@Component({
  selector: 'app-recherche',
  imports: [SearchFormComponent, ResultComponent],
  templateUrl: './recherche.component.html',
  styleUrl: './recherche.component.scss',
})
export class RechercheComponent implements OnInit {
  private readonly sortieApi = inject(SortieService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly searchTrigger$ = new Subject<SortieCriteriaParams>();

  protected readonly loading = signal<boolean>(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly criteria = signal<SortieSearchCriteria>({ ...INITIAL_SORTIE_SEARCH_CRITERIA });

  protected readonly entries = signal<SortieDto[]>([]);
  protected readonly totalEntries = signal<number>(0);
  protected readonly offset = signal<number>(0);
  protected readonly limit = signal<number>(15);

  constructor() {
    this.searchTrigger$
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.errorMessage.set(null);
        }),
        switchMap((params) =>
          this.sortieApi.search(params).pipe(
            catchError(() => {
              this.errorMessage.set(
                'Impossible de contacter le service PUI (/api/pui/sortie). Vérifiez que le backend et PostgreSQL sont démarrés.',
              );
              return of(null);
            }),
          ),
        ),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((response) => {
        this.loading.set(false);
        if (!response) {
          this.entries.set([]);
          this.totalEntries.set(0);
          return;
        }
        this.entries.set(response.items);
        this.totalEntries.set(response.total);
        this.offset.set(response.offset);
        this.limit.set(response.limit);
      });
  }

  ngOnInit(): void {
    this.fetchEntries();
  }

  protected onCriteriaChange(criteria: SortieSearchCriteria): void {
    this.criteria.set(criteria);
  }

  protected onSearch(criteria: SortieSearchCriteria): void {
    this.criteria.set(criteria);
    this.offset.set(0);
    this.fetchEntries();
  }

  protected onOffsetChange(newOffset: number): void {
    this.offset.set(newOffset);
    this.fetchEntries();
  }

  private fetchEntries(): void {
    this.searchTrigger$.next(this.toApiParams(this.criteria(), this.offset(), this.limit()));
  }

  private toApiParams(
    c: SortieSearchCriteria,
    offset: number,
    limit: number,
  ): SortieCriteriaParams {
    const parsedNumero = c.numeroSortie.trim() ? Number(c.numeroSortie.trim()) : undefined;

    return {
      numeroSortie:
        parsedNumero !== undefined && Number.isInteger(parsedNumero) && parsedNumero > 0
          ? parsedNumero
          : undefined,
      fournisseur: c.counterparty.trim() || undefined,
      produit: c.query.trim() || undefined,
      magasin: c.magasin.trim() || undefined,
      uf: c.uf.trim() || undefined,
      statut: c.statut !== 'all' ? c.statut : undefined,
      motif: c.reason !== 'all' ? c.reason : undefined,
      estStupefiant: c.narcotic === 'only' ? true : c.narcotic === 'exclude' ? false : undefined,
      dateDebut: c.dateFrom || undefined,
      dateFin: c.dateTo || undefined,
      offset,
      limit,
    };
  }
}
