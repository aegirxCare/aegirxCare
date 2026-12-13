import { Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PuiStoreService } from '../../services/pui-store.service';
import { PuiStockItem } from '../../models/pui.models';
import { UiStateService } from '../../../../core/services/ui-state.service';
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
  selector: 'app-pui-ruptures',
  imports: [RouterLink, SearchForm, ResultTable, StatusBadge],
  templateUrl: './pui-ruptures.component.html',
  styleUrl: './pui-ruptures.component.css',
})
export class PuiRuptures {
  protected readonly store = inject(PuiStoreService);
  private readonly ui = inject(UiStateService);
  private readonly router = inject(Router);

  protected readonly criteria = signal<SearchCriteria>({
    dci: '',
    lotNumber: '',
    supplier: 'all',
    alertType: 'all',
    expBefore: '',
  });

  protected readonly columns: ResultColumn[] = [
    { key: 'product', label: 'Produit & Alternative' },
    { key: 'lot', label: 'Lot / Péremption' },
    { key: 'stock', label: 'Stock / Seuil', align: 'right' },
    { key: 'type', label: 'Alerte' },
    { key: 'actions', label: 'Actions', align: 'right' },
  ];

  protected readonly searchFields = computed<SearchFieldConfig[]>(() => {
    const suppliers = Array.from(
      new Set(this.store.shortageAndExpiringItems().map((s) => s.supplier)),
    ).sort();
    return [
      { key: 'dci', label: 'Produit / DCI', type: 'text', placeholder: 'Pipéracilline, Insuline…' },
      { key: 'lotNumber', label: 'Numéro de lot', type: 'text', placeholder: 'LOT-… / FRIGO-…', mono: true },
      {
        key: 'supplier',
        label: 'Fournisseur',
        type: 'select',
        options: [
          { value: 'all', label: 'Tous les fournisseurs' },
          ...suppliers.map((s) => ({ value: s, label: s })),
        ],
      },
      {
        key: 'alertType',
        label: 'Type d’alerte',
        type: 'select',
        options: [
          { value: 'all', label: 'Toutes les alertes' },
          { value: 'out_of_stock', label: 'Rupture totale (0)' },
          { value: 'low_stock', label: 'Sous seuil minimum' },
          { value: 'expiring_soon', label: 'Péremption < 60j' },
        ],
      },
      { key: 'expBefore', label: 'Péremption avant le', type: 'date' },
    ];
  });

  protected readonly filteredItems = computed(() => {
    const c = this.criteria();
    const dci = (c['dci'] ?? '').trim().toLowerCase();
    const lot = (c['lotNumber'] ?? '').trim().toLowerCase();
    const supplier = c['supplier'] ?? 'all';
    const alertType = c['alertType'] ?? 'all';
    const expBefore = c['expBefore'] ?? '';

    return this.store.shortageAndExpiringItems().filter((i) => {
      if (dci && !i.dciName.toLowerCase().includes(dci) && !i.tallManLabel.toLowerCase().includes(dci)) {
        return false;
      }
      if (lot && !i.lotNumber.toLowerCase().includes(lot)) return false;
      if (supplier !== 'all' && i.supplier !== supplier) return false;
      if (alertType !== 'all' && this.store.getStockStatus(i) !== alertType) return false;
      if (expBefore && i.expirationDate > expBefore) return false;
      return true;
    });
  });

  protected openProduct(id: string): void {
    this.router.navigate(['/pui/stocks', id]);
  }

  protected requestRestock(item: PuiStockItem): void {
    this.ui.showToast(
      `Demande de réapprovisionnement envoyée aux Achats pour ${item.tallManLabel} (${item.supplier}).`,
      'info',
    );
  }
}
