import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PuiStoreService } from '../../services/pui-store.service';
import {
  SearchCriteria,
  SearchFieldConfig,
  SearchForm,
} from '../../components/search-form/search-form.component';
import {
  ResultColumn,
  ResultTable,
} from '../../components/result/result-table.component';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-pui-stocks',
  imports: [RouterLink, SearchForm, ResultTable, StatusBadge],
  templateUrl: './pui-stocks.component.html',
  styleUrl: './pui-stocks.component.css',
})
export class PuiStocks {
  protected readonly store = inject(PuiStoreService);
  private readonly router = inject(Router);

  protected readonly criteria = signal<SearchCriteria>({
    dci: '',
    codeUcd: '',
    lotNumber: '',
    supplier: 'all',
    location: '',
    status: 'all',
    expBefore: '',
    risk: 'all',
  });

  protected readonly columns: ResultColumn[] = [
    { key: 'product', label: 'Produit (DCI / UCD)' },
    { key: 'lot', label: 'Lot & Péremption' },
    { key: 'location', label: 'Emplacement / Fournisseur' },
    { key: 'qty', label: 'Stock', align: 'right' },
    { key: 'status', label: 'Statut', align: 'right' },
    { key: 'actions', label: 'Actions', align: 'right' },
  ];

  protected readonly searchFields = computed<SearchFieldConfig[]>(() => {
    const suppliers = Array.from(new Set(this.store.stocks().map((s) => s.supplier))).sort();
    return [
      { key: 'dci', label: 'Produit / DCI', type: 'text', placeholder: 'Ex: Paracétamol, DOBUTamine…' },
      { key: 'codeUcd', label: 'Code UCD', type: 'text', placeholder: '340089…', mono: true },
      { key: 'lotNumber', label: 'Numéro de lot', type: 'text', placeholder: 'LOT-26…', mono: true },
      {
        key: 'supplier',
        label: 'Fournisseur',
        type: 'select',
        options: [
          { value: 'all', label: 'Tous les fournisseurs' },
          ...suppliers.map((s) => ({ value: s, label: s })),
        ],
      },
      { key: 'location', label: 'Emplacement', type: 'text', placeholder: 'Rayon, Coffre, Frigo…' },
      {
        key: 'status',
        label: 'Statut du stock',
        type: 'select',
        options: [
          { value: 'all', label: 'Tous les statuts' },
          { value: 'in_stock', label: 'En stock' },
          { value: 'low_stock', label: 'Stock faible' },
          { value: 'out_of_stock', label: 'Rupture' },
          { value: 'expiring_soon', label: 'Péremption proche (< 60j)' },
        ],
      },
      { key: 'expBefore', label: 'Péremption avant le', type: 'date' },
      {
        key: 'risk',
        label: 'Vigilance',
        type: 'select',
        options: [
          { value: 'all', label: 'Toutes classifications' },
          { value: 'narcotic', label: 'Stupéfiant (Coffre)' },
          { value: 'lasa', label: 'Médicament LASA' },
          { value: 'high_alert', label: 'Haut risque' },
        ],
      },
    ];
  });

  protected readonly filteredStocks = computed(() => {
    const c = this.criteria();
    const dci = (c['dci'] ?? '').trim().toLowerCase();
    const ucd = (c['codeUcd'] ?? '').trim().toLowerCase();
    const lot = (c['lotNumber'] ?? '').trim().toLowerCase();
    const supplier = c['supplier'] ?? 'all';
    const loc = (c['location'] ?? '').trim().toLowerCase();
    const status = c['status'] ?? 'all';
    const expBefore = c['expBefore'] ?? '';
    const risk = c['risk'] ?? 'all';

    return this.store.stocks().filter((s) => {
      if (dci && !s.dciName.toLowerCase().includes(dci) && !s.tallManLabel.toLowerCase().includes(dci)) {
        return false;
      }
      if (ucd && !s.codeUcd.toLowerCase().includes(ucd)) return false;
      if (lot && !s.lotNumber.toLowerCase().includes(lot)) return false;
      if (supplier !== 'all' && s.supplier !== supplier) return false;
      if (loc && !s.location.toLowerCase().includes(loc)) return false;
      if (status !== 'all' && this.store.getStockStatus(s) !== status) return false;
      if (expBefore && s.expirationDate > expBefore) return false;
      if (risk === 'narcotic' && !s.isNarcotic) return false;
      if (risk === 'lasa' && !s.isLasa) return false;
      if (risk === 'high_alert' && !s.isHighAlert) return false;
      return true;
    });
  });

  protected goToNewProduct(): void {
    this.router.navigate(['/pui/stocks/nouveau']);
  }

  protected openDetail(id: string): void {
    this.router.navigate(['/pui/stocks', id]);
  }
}
