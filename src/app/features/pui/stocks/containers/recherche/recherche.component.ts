import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import {
  INITIAL_STOCK_SEARCH_CRITERIA,
  SearchFormComponent,
  StockSearchCriteria,
} from '../../components/search-form/search-form.component';
import { StockCriteriaParams, StockDto } from '../../models/stock.models';
import { StockService } from '../../services/stocks.service';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, tap, switchMap, catchError, of } from 'rxjs';
import { ResultComponent } from '../../components/result/result.component';

@Component({
  selector: 'app-recherche',
  templateUrl: './recherche.component.html',
  styleUrl: './recherche.component.scss',
  imports: [SearchFormComponent, ResultComponent],
})
export class RechercheComponent implements OnInit {
  private readonly stockApi = inject(StockService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly searchTrigger$ = new Subject<StockCriteriaParams>();

  protected readonly loading = signal<boolean>(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly criteria = signal<StockSearchCriteria>({ ...INITIAL_STOCK_SEARCH_CRITERIA });

  protected readonly entries = signal<StockDto[]>([]);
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
          this.stockApi.search(params).pipe(
            catchError(() => {
              this.errorMessage.set(
                'Impossible de contacter le service PUI (/api/pui/stock). Vérifiez que le backend et PostgreSQL sont démarrés.',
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

  protected onCriteriaChange(criteria: StockSearchCriteria): void {
    this.criteria.set(criteria);
  }

  protected onSearch(criteria: StockSearchCriteria): void {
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
    c: StockSearchCriteria,
    offset: number,
    limit: number,
  ): StockCriteriaParams {
    return {
      magasin: c.magasin.trim() || undefined,
      produit: c.query.trim() || undefined,
      offset,
      limit,
    };
  }

}
