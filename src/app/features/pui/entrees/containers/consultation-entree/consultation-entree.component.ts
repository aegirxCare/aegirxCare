import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { PuiStoreService } from '../../../commun/services/pui-store.service';
import { SkeletonComponent } from '../../../../commun/components/skeleton/skeleton.component';

export interface EntreeProductLine {
  id: string;
  productId: string;
  codeUcd: string;
  productLabel: string;
  lotNumber: string;
  expirationDate: string;
  quantity: number;
  unit: string;
  location: string;
  isNarcotic?: boolean;
}

@Component({
  selector: 'app-consultation-entree',
  imports: [RouterLink, SkeletonComponent],
  templateUrl: './consultation-entree.component.html',
  styleUrl: './consultation-entree.component.scss',
})
export class ConsultationEntreeComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly puiStore = inject(PuiStoreService);

  protected readonly loading = signal<boolean>(false);

  private readonly entryId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id') ?? '')),
    { initialValue: this.route.snapshot.paramMap.get('id') ?? '' },
  );

  private readonly extraReceivedLines = signal<EntreeProductLine[]>([]);
  private readonly receivedPendingIds = signal<string[]>([]);

  protected readonly entry = computed(() => {
    const id = this.entryId();
    return id ? this.puiStore.getMovementById(id) : undefined;
  });

  protected readonly primaryStock = computed(() => {
    const current = this.entry();
    return current ? this.puiStore.getStockById(current.productId) : undefined;
  });

  protected readonly productLines = computed<EntreeProductLine[]>(() => {
    const current = this.entry();
    if (!current) {
      return [];
    }

    const stock = this.primaryStock();
    const baseLine: EntreeProductLine = {
      id: current.id,
      productId: current.productId,
      codeUcd: current.codeUcd,
      productLabel: current.productLabel,
      lotNumber: current.lotNumber,
      expirationDate: current.expirationDate,
      quantity: current.quantity,
      unit: current.unit,
      location: stock?.location ?? 'Pharmacie centrale · PUI',
      isNarcotic: current.isNarcotic,
    };

    return [baseLine, ...this.extraReceivedLines()];
  });

  protected readonly pendingLines = computed<EntreeProductLine[]>(() => {
    const current = this.entry();
    if (!current) {
      return [];
    }

    const receivedIds = new Set(this.receivedPendingIds());
    const candidates = this.puiStore
      .stocks()
      .filter((item) => item.id !== current.productId)
      .sort((a, b) => {
        const aMatch = a.supplier === current.counterparty ? 0 : 1;
        const bMatch = b.supplier === current.counterparty ? 0 : 1;
        return aMatch - bMatch;
      })
      .slice(0, 2);

    return candidates
      .filter((item) => !receivedIds.has(`pending-${current.id}-${item.id}`))
      .map((item) => ({
        id: `pending-${current.id}-${item.id}`,
        productId: item.id,
        codeUcd: item.codeUcd,
        productLabel: `${item.tallManLabel} ${item.strength}`,
        lotNumber: item.lotNumber,
        expirationDate: item.expirationDate,
        quantity: Math.max(10, Math.round(item.minThreshold / 2)),
        unit: item.unit,
        location: item.location,
        isNarcotic: item.isNarcotic,
      }));
  });

  protected readonly statusLabel = computed(() =>
    this.pendingLines().length > 0 ? 'Réception partielle' : 'Réceptionnée',
  );

  protected receiveLine(line: EntreeProductLine): void {
    const current = this.entry();
    if (!current) {
      return;
    }

    this.puiStore.recordMovement({
      type: 'ENTREE',
      productId: line.productId,
      quantity: line.quantity,
      lotNumber: line.lotNumber,
      expirationDate: line.expirationDate,
      counterparty: current.counterparty,
      reason: current.reason,
      referenceDoc: current.referenceDoc,
    });

    this.receivedPendingIds.update((ids) => [...ids, line.id]);
    this.extraReceivedLines.update((lines) => [...lines, line]);
  }
}
