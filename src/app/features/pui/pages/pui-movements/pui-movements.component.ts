import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PuiStoreService } from '../../services/pui-store.service';
import { PuiMovementType } from '../../models/pui.models';
import {
  SearchCriteria,
  SearchFieldConfig,
  SearchForm,
} from '../../components/search-form/search-form.component';
import {
  ResultColumn,
  ResultTable,
} from '../../components/result/result-table.component';

@Component({
  selector: 'app-pui-movements',
  imports: [RouterLink, SearchForm, ResultTable],
  templateUrl: './pui-movements.component.html',
  styleUrl: './pui-movements.component.css',
})
export class PuiMovements {
  protected readonly store = inject(PuiStoreService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly routeData = toSignal(this.route.data, { initialValue: this.route.snapshot.data });
  protected readonly movementType = computed<PuiMovementType>(
    () => (this.routeData()['movementType'] as PuiMovementType) ?? 'ENTREE',
  );
  protected readonly isEntry = computed(() => this.movementType() === 'ENTREE');
  protected readonly baseRoute = computed(() => (this.isEntry() ? '/pui/entrees' : '/pui/sorties'));

  protected readonly criteria = signal<SearchCriteria>({
    product: '',
    codeUcd: '',
    lotNumber: '',
    referenceDoc: '',
    counterparty: '',
    reason: 'all',
    dateFrom: '',
    dateTo: '',
    operator: '',
  });

  constructor() {
    effect(() => {
      this.isEntry();
      this.criteria.set({
        product: '',
        codeUcd: '',
        lotNumber: '',
        referenceDoc: '',
        counterparty: '',
        reason: 'all',
        dateFrom: '',
        dateTo: '',
        operator: '',
      });
    });
  }

  protected readonly baseList = computed(() =>
    this.isEntry() ? this.store.entries() : this.store.exits(),
  );

  protected readonly columns = computed<ResultColumn[]>(() => [
    { key: 'date', label: 'Date / Heure' },
    { key: 'product', label: 'Produit / UCD / Lot' },
    { key: 'counterparty', label: this.isEntry() ? 'Fournisseur / Motif' : 'Service / Motif' },
    { key: 'ref', label: 'Document / Opérateur' },
    { key: 'qty', label: 'Quantité', align: 'right' },
    { key: 'actions', label: 'Actions', align: 'right' },
  ]);

  protected readonly searchFields = computed<SearchFieldConfig[]>(() => {
    const reasons = Array.from(new Set(this.baseList().map((m) => m.reason)));
    return [
      { key: 'product', label: 'Produit / DCI', type: 'text', placeholder: 'Ex: Morphine, Vancomycine…' },
      { key: 'codeUcd', label: 'Code UCD', type: 'text', placeholder: '340089…', mono: true },
      { key: 'lotNumber', label: 'Numéro de lot', type: 'text', placeholder: 'LOT-26 / STUP-26…', mono: true },
      {
        key: 'referenceDoc',
        label: this.isEntry() ? 'N° Bon de livraison' : 'N° Bon de sortie',
        type: 'text',
        placeholder: this.isEntry() ? 'BL-2026-…' : 'BS-2026-…',
        mono: true,
      },
      {
        key: 'counterparty',
        label: this.isEntry() ? 'Fournisseur / Provenance' : 'Service destinataire',
        type: 'text',
        placeholder: this.isEntry() ? 'Sanofi, Renaudin…' : 'Cardiologie, Réanimation…',
      },
      {
        key: 'reason',
        label: 'Motif',
        type: 'select',
        options: [
          { value: 'all', label: 'Tous les motifs' },
          ...reasons.map((r) => ({ value: r, label: r })),
        ],
      },
      { key: 'dateFrom', label: 'Date début', type: 'date' },
      { key: 'dateTo', label: 'Date fin', type: 'date' },
      { key: 'operator', label: 'Opérateur', type: 'text', placeholder: 'Dr. Haddad, Perez…' },
    ];
  });

  protected readonly filteredMovements = computed(() => {
    const c = this.criteria();
    const product = (c['product'] ?? '').trim().toLowerCase();
    const ucd = (c['codeUcd'] ?? '').trim().toLowerCase();
    const lot = (c['lotNumber'] ?? '').trim().toLowerCase();
    const ref = (c['referenceDoc'] ?? '').trim().toLowerCase();
    const cp = (c['counterparty'] ?? '').trim().toLowerCase();
    const reason = c['reason'] ?? 'all';
    const dateFrom = c['dateFrom'] ?? '';
    const dateTo = c['dateTo'] ?? '';
    const op = (c['operator'] ?? '').trim().toLowerCase();

    return this.baseList().filter((m) => {
      const movDate = m.dateTime.slice(0, 10);
      if (product && !m.productLabel.toLowerCase().includes(product)) return false;
      if (ucd && !m.codeUcd.toLowerCase().includes(ucd)) return false;
      if (lot && !m.lotNumber.toLowerCase().includes(lot)) return false;
      if (ref && !m.referenceDoc.toLowerCase().includes(ref)) return false;
      if (cp && !m.counterparty.toLowerCase().includes(cp)) return false;
      if (reason !== 'all' && m.reason !== reason) return false;
      if (dateFrom && movDate < dateFrom) return false;
      if (dateTo && movDate > dateTo) return false;
      if (op && !m.operator.toLowerCase().includes(op)) return false;
      return true;
    });
  });

  protected goToNew(): void {
    this.router.navigate([this.baseRoute(), 'nouveau']);
  }

  protected openDetail(id: string): void {
    this.router.navigate([this.baseRoute(), id]);
  }
}
