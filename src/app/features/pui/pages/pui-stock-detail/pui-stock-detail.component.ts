import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { PuiStoreService } from '../../services/pui-store.service';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-pui-stock-detail',
  imports: [RouterLink, StatusBadge],
  templateUrl: './pui-stock-detail.component.html',
  styleUrl: './pui-stock-detail.component.css',
})
export class PuiStockDetail {
  protected readonly store = inject(PuiStoreService);
  private readonly route = inject(ActivatedRoute);

  private readonly productId = toSignal(
    this.route.paramMap.pipe(map((p) => p.get('id') ?? '')),
    { initialValue: this.route.snapshot.paramMap.get('id') ?? '' },
  );

  protected readonly product = computed(() => this.store.getStockById(this.productId()));
  protected readonly productMovements = computed(() =>
    this.store.getMovementsForProduct(this.productId()),
  );

  protected readonly editMode = signal(false);
  protected readonly editThreshold = signal(0);
  protected readonly editLocation = signal('');
  protected readonly editSupplier = signal('');
  protected readonly editAlternative = signal('');

  protected startEdit(): void {
    const p = this.product();
    if (!p) return;
    this.editThreshold.set(p.minThreshold);
    this.editLocation.set(p.location);
    this.editSupplier.set(p.supplier);
    this.editAlternative.set(p.therapeuticAlternative ?? '');
    this.editMode.set(true);
  }

  protected saveEdit(event: Event): void {
    event.preventDefault();
    const p = this.product();
    if (!p) return;
    this.store.updateStockItem(p.id, {
      minThreshold: Math.max(0, this.editThreshold()),
      location: this.editLocation().trim(),
      supplier: this.editSupplier().trim(),
      therapeuticAlternative: this.editAlternative().trim() || undefined,
    });
    this.editMode.set(false);
  }
}
