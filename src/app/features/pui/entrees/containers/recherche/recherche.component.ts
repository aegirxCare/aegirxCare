import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, of, switchMap, tap } from 'rxjs';
import {
  EntreeSearchCriteria,
  INITIAL_ENTREE_SEARCH_CRITERIA,
  SearchFormComponent,
} from '../../components/search-form/search-form.component';
import { ResultComponent } from '../../components/result/result.component';
import { EntreeCriteriaParams, EntreeDto } from '../../models/entree.models';
import { EntreeApiService } from '../../services/entree-api.service';

@Component({
  selector: 'app-recherche',
  imports: [SearchFormComponent, ResultComponent],
  templateUrl: './recherche.component.html',
  styleUrl: './recherche.component.scss',
})
export class RechercheComponent implements OnInit {
  private readonly entreeApi = inject(EntreeApiService);
  private readonly destroyRef = inject(DestroyRef);

  private readonly searchTrigger$ = new Subject<EntreeCriteriaParams>();

  protected readonly loading = signal<boolean>(false);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly criteria = signal<EntreeSearchCriteria>({ ...INITIAL_ENTREE_SEARCH_CRITERIA });

  protected readonly entries = signal<EntreeDto[]>([]);
  protected readonly totalEntries = signal<number>(0);
  protected readonly offset = signal<number>(0);
  protected readonly limit = signal<number>(20);

  constructor() {
    this.searchTrigger$
      .pipe(
        tap(() => {
          this.loading.set(true);
          this.errorMessage.set(null);
        }),
        switchMap((params) =>
          this.entreeApi.search(params).pipe(
            catchError(() => {
              this.errorMessage.set(
                'Impossible de contacter le service PUI (/api/pui/entree). Vérifiez que le backend et PostgreSQL sont démarrés.',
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

  protected onCriteriaChange(criteria: EntreeSearchCriteria): void {
    this.criteria.set(criteria);
  }

  protected onSearch(criteria: EntreeSearchCriteria): void {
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
    c: EntreeSearchCriteria,
    offset: number,
    limit: number,
  ): EntreeCriteriaParams {
    const parsedNumero = c.numeroEntree.trim() ? Number(c.numeroEntree.trim()) : undefined;

    return {
      numeroEntree:
        parsedNumero !== undefined && Number.isInteger(parsedNumero) && parsedNumero > 0
          ? parsedNumero
          : undefined,
      numeroCommande: c.numeroCommande.trim() || undefined,
      numeroBl: c.referenceDoc.trim() || undefined,
      fournisseur: c.counterparty.trim() || undefined,
      produit: c.query.trim() || undefined,
      numeroLot: c.lotNumber.trim() || undefined,
      magasin: c.magasin.trim() || undefined,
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
