import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { PuiStoreService } from '../../services/pui-store.service';
import { PuiMovementType } from '../../models/pui.models';

@Component({
  selector: 'app-pui-movement-form',
  imports: [RouterLink],
  templateUrl: './pui-movement-form.component.html',
  styleUrl: './pui-movement-form.component.css',
})
export class PuiMovementForm {
  protected readonly store = inject(PuiStoreService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly routeData = toSignal(this.route.data, { initialValue: this.route.snapshot.data });
  protected readonly movementType = computed<PuiMovementType>(
    () => (this.routeData()['movementType'] as PuiMovementType) ?? 'ENTREE',
  );
  protected readonly isEntry = computed(() => this.movementType() === 'ENTREE');
  protected readonly backRoute = computed(() => (this.isEntry() ? '/pui/entrees' : '/pui/sorties'));

  protected readonly productId = signal(
    this.route.snapshot.queryParamMap.get('productId') || this.store.stocks()[0]?.id || '',
  );
  protected readonly quantity = signal(10);
  protected readonly lotNumber = signal('');
  protected readonly expirationDate = signal('');
  protected readonly counterparty = signal('');
  protected readonly reason = signal('Livraison fournisseur');
  protected readonly referenceDoc = signal('');

  protected readonly selectedProduct = computed(() => this.store.getStockById(this.productId()));

  protected readonly projectedStock = computed(() => {
    const p = this.selectedProduct();
    if (!p) return 0;
    const delta = this.isEntry() ? this.quantity() : -this.quantity();
    return p.quantityAvailable + delta;
  });

  constructor() {
    effect(() => {
      const entry = this.isEntry();
      const prod = this.store.getStockById(this.productId()) ?? this.store.stocks()[0];
      if (prod) {
        this.lotNumber.set(prod.lotNumber);
        this.expirationDate.set(prod.expirationDate);
        this.counterparty.set(entry ? prod.supplier : 'Cardiologie · 3e étage');
      }
      this.reason.set(entry ? 'Livraison fournisseur' : 'Dotation globale unité');
    });
  }

  protected onProductChange(event: Event): void {
    const id = (event.target as HTMLSelectElement).value;
    this.productId.set(id);
    const prod = this.store.getStockById(id);
    if (prod) {
      this.lotNumber.set(prod.lotNumber);
      this.expirationDate.set(prod.expirationDate);
      if (this.isEntry()) {
        this.counterparty.set(prod.supplier);
      }
    }
  }

  protected submit(event: Event): void {
    event.preventDefault();
    const created = this.store.recordMovement({
      type: this.movementType(),
      productId: this.productId(),
      quantity: this.quantity(),
      lotNumber: this.lotNumber(),
      expirationDate: this.expirationDate(),
      counterparty: this.counterparty(),
      reason: this.reason(),
      referenceDoc: this.referenceDoc(),
    });
    if (created) {
      this.router.navigate([this.backRoute(), created.id]);
    }
  }
}
