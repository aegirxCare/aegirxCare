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
  selector: 'app-pui-risques',
  imports: [RouterLink, SearchForm, ResultTable, StatusBadge],
  templateUrl: './pui-risques.component.html',
  styleUrl: './pui-risques.component.css',
})
export class PuiRisques {
  protected readonly store = inject(PuiStoreService);
  private readonly router = inject(Router);

  protected readonly criteria = signal<SearchCriteria>({
    dci: '',
    codeUcd: '',
    lotNumber: '',
    classification: 'all',
    location: '',
  });

  protected readonly searchFields: SearchFieldConfig[] = [
    { key: 'dci', label: 'Médicament (DCI / Tall Man)', type: 'text', placeholder: 'Morphine, DOBUTamine…' },
    { key: 'codeUcd', label: 'Code UCD', type: 'text', placeholder: '340089…', mono: true },
    { key: 'lotNumber', label: 'Numéro de lot', type: 'text', placeholder: 'STUP-26 / LOT-26…', mono: true },
    {
      key: 'classification',
      label: 'Classification',
      type: 'select',
      options: [
        { value: 'all', label: 'Toutes classifications' },
        { value: 'narcotic', label: 'Stupéfiant (Coffre)' },
        { value: 'lasa', label: 'LASA' },
        { value: 'high_alert', label: 'Haut risque' },
      ],
    },
    { key: 'location', label: 'Casier / Emplacement', type: 'text', placeholder: 'Coffre, Zone Haut Risque…' },
  ];

  protected readonly columns: ResultColumn[] = [
    { key: 'product', label: 'Médicament (Tall Man / Lot)' },
    { key: 'classification', label: 'Classification vigilance' },
    { key: 'location', label: 'Stockage sécurisé' },
    { key: 'balance', label: 'Balance coffre / stock', align: 'right' },
    { key: 'actions', label: 'Actions', align: 'right' },
  ];

  protected readonly filteredItems = computed(() => {
    const c = this.criteria();
    const dci = (c['dci'] ?? '').trim().toLowerCase();
    const ucd = (c['codeUcd'] ?? '').trim().toLowerCase();
    const lot = (c['lotNumber'] ?? '').trim().toLowerCase();
    const cls = c['classification'] ?? 'all';
    const loc = (c['location'] ?? '').trim().toLowerCase();

    return this.store.highRiskItems().filter((i) => {
      if (dci && !i.dciName.toLowerCase().includes(dci) && !i.tallManLabel.toLowerCase().includes(dci)) {
        return false;
      }
      if (ucd && !i.codeUcd.toLowerCase().includes(ucd)) return false;
      if (lot && !i.lotNumber.toLowerCase().includes(lot)) return false;
      if (cls === 'narcotic' && !i.isNarcotic) return false;
      if (cls === 'lasa' && !i.isLasa) return false;
      if (cls === 'high_alert' && !i.isHighAlert) return false;
      if (loc && !i.location.toLowerCase().includes(loc)) return false;
      return true;
    });
  });

  protected openProduct(id: string): void {
    this.router.navigate(['/pui/stocks', id]);
  }
}
