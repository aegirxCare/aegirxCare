import { Component, DestroyRef, inject, input, OnChanges, output, signal, SimpleChanges } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, debounceTime, distinctUntilChanged, map, of, switchMap } from 'rxjs';
import { StockService } from '../../../pui/stocks/services/stocks.service';
import { CodeLibelleDTO } from '../../models/data.model';
import { StockSearchResponse } from '../../../pui/stocks/models/stock.models';

export interface ProduitSelectionne {
    id: number;
    produit: CodeLibelleDTO;
    quantite: number;
    quantiteStock: number;
}

interface ProduitSearch {
    id: number;
    produit: CodeLibelleDTO;
    quantiteStock: number;
    quantiteSaisie: number | null;
}

@Component({
    selector: 'app-ajout-produit',
    templateUrl: './ajout-produit.component.html',
    styleUrl: './ajout-produit.component.scss',
    host: {
        '(document:keydown.escape)': 'onEscape()',
    },
})
export class AjoutProduit implements OnChanges {
    protected readonly stockService = inject(StockService);
    private readonly destroyRef = inject(DestroyRef);
    private readonly search$ = new Subject<{ magasin: string; produit: string; seq: number }>();
    private openSeq = 0;

    readonly open = input<boolean>(false);
    readonly title = input<string>('Ajouter un produit');
    readonly closed = output<void>();

    readonly magasin = input<string>('');
    protected readonly produit = signal<string>('');

    protected readonly produitsSearch = signal<ProduitSearch[]>([]);
    protected readonly selectionById = signal<Record<number, ProduitSelectionne>>({});
    readonly produitsAjoutes = output<ProduitSelectionne[]>();

    constructor() {
        this.search$
            .pipe(
                debounceTime(200),
                distinctUntilChanged(
                    (a, b) => a.seq === b.seq && a.magasin === b.magasin && a.produit === b.produit,
                ),
                switchMap(({ magasin, produit }) => {
                    const request$ = produit
                        ? this.stockService.searchProduitByMagasinAndCodeProduit(magasin, produit)
                        : this.stockService.searchProduitByMagasin(magasin);

                    return request$.pipe(
                        map((response: StockSearchResponse) =>
                            response.items.map<ProduitSearch>((item) => ({
                                id: item.id,
                                produit: item.produit,
                                quantiteStock: item.quantite,
                                quantiteSaisie: this.selectionById()[item.id]?.quantite ?? null,
                            })),
                        ),
                        catchError(() => of<ProduitSearch[]>([])),
                    );
                }),
                takeUntilDestroyed(this.destroyRef),
            )
            .subscribe((produits) => this.produitsSearch.set(produits));
    }

    protected onProduitChange(rawValue: string): void {
        this.produit.set(rawValue);
        this.search$.next({
            magasin: this.magasin() ?? '',
            produit: rawValue.trim(),
            seq: this.openSeq,
        });
    }

    protected onQuantiteChange(entry: ProduitSearch, rawValue: string): void {
        const parsed = rawValue.trim() === '' ? null : Number(rawValue);
        const quantiteSaisie = parsed !== null && !Number.isNaN(parsed) ? parsed : null;

        this.produitsSearch.update((list) =>
            list.map((item) => (item.id === entry.id ? { ...item, quantiteSaisie } : item)),
        );

        this.selectionById.update((current) => {
            const next = { ...current };
            if (quantiteSaisie !== null && quantiteSaisie > 0) {
                next[entry.id] = {
                    id: entry.id,
                    produit: entry.produit,
                    quantite: quantiteSaisie,
                    quantiteStock: entry.quantiteStock,
                };
            } else {
                delete next[entry.id];
            }
            return next;
        });
    }

    protected close(): void {
        this.closed.emit();
    }

    protected onSubmit(event: Event): void {
        event.preventDefault();

        const selection = Object.values(this.selectionById());
        if (selection.length > 0) {
            this.produitsAjoutes.emit(selection);
        }
        this.close();
    }

    protected onEscape(): void {
        if (this.open()) {
            this.close();
        }
    }

    ngOnChanges(changes: SimpleChanges): void {
        if (changes['open'] && this.open()) {
            this.openSeq++;
            this.produit.set('');
            this.selectionById.set({});
            this.search$.next({
                magasin: this.magasin() ?? '',
                produit: '',
                seq: this.openSeq,
            });
        }
    }
}
