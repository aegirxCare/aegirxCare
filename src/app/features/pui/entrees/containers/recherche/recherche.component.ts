import { Component, computed, inject, signal } from '@angular/core';
import {
  EntreeSearchCriteria,
  INITIAL_ENTREE_SEARCH_CRITERIA,
  SearchFormComponent,
} from '../../components/search-form/search-form.component';
import { ResultComponent } from '../../components/result/result.component';
import { PuiStoreService } from '../../../commun/services/pui-store.service';

@Component({
  selector: 'app-recherche',
  imports: [SearchFormComponent, ResultComponent],
  templateUrl: './recherche.component.html',
  styleUrl: './recherche.component.scss',
})
export class RechercheComponent {
  private readonly puiStore = inject(PuiStoreService);

  protected readonly loading = signal<boolean>(false);
  protected readonly criteria = signal<EntreeSearchCriteria>({ ...INITIAL_ENTREE_SEARCH_CRITERIA });

  protected readonly totalEntries = computed(() => this.puiStore.entries().length);

  protected readonly filteredEntries = computed(() => {
    const c = this.criteria();
    const query = c.query.trim().toLowerCase();
    const lot = c.lotNumber.trim().toLowerCase();
    const refDoc = c.referenceDoc.trim().toLowerCase();
    const counterparty = c.counterparty.trim().toLowerCase();

    return this.puiStore.entries().filter((entry) => {
      if (
        query &&
        !entry.productLabel.toLowerCase().includes(query) &&
        !entry.codeUcd.toLowerCase().includes(query)
      ) {
        return false;
      }
      if (lot && !entry.lotNumber.toLowerCase().includes(lot)) {
        return false;
      }
      if (refDoc && !entry.referenceDoc.toLowerCase().includes(refDoc)) {
        return false;
      }
      if (counterparty && !entry.counterparty.toLowerCase().includes(counterparty)) {
        return false;
      }
      if (c.reason !== 'all' && entry.reason !== c.reason) {
        return false;
      }
      if (c.narcotic === 'only' && !entry.isNarcotic) {
        return false;
      }
      if (c.narcotic === 'exclude' && entry.isNarcotic) {
        return false;
      }

      const entryDate = entry.dateTime.slice(0, 10);
      if (c.dateFrom && entryDate < c.dateFrom) {
        return false;
      }
      if (c.dateTo && entryDate > c.dateTo) {
        return false;
      }

      return true;
    });
  });

  protected onCriteriaChange(criteria: EntreeSearchCriteria): void {
    this.criteria.set(criteria);
  }
}
