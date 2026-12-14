import { Injectable, computed, inject, signal } from '@angular/core';
import { MOCK_PUI_MOVEMENTS, MOCK_PUI_STOCKS } from '../../../../core/data/mock-pui.data';
import {
  CreateMovementInput,
  PuiMovement,
  PuiStockItem,
  PuiStockStatus,
} from '../../commun/models/pui.models';
import { UiStateService } from '../../../../core/services/ui-state.service';

@Injectable({ providedIn: 'root' })
export class PuiStoreService {
  private readonly ui = inject(UiStateService);

  readonly stocks = signal<PuiStockItem[]>(MOCK_PUI_STOCKS);
  readonly movements = signal<PuiMovement[]>(MOCK_PUI_MOVEMENTS);

  readonly entries = computed(() => this.movements().filter((m) => m.type === 'ENTREE'));
  readonly exits = computed(() => this.movements().filter((m) => m.type === 'SORTIE'));

  readonly shortageAndExpiringItems = computed(() =>
    this.stocks().filter((item) => this.getStockStatus(item) !== 'in_stock'),
  );

  readonly highRiskItems = computed(() =>
    this.stocks().filter((item) => item.isNarcotic || item.isLasa || item.isHighAlert),
  );

  getStockStatus(item: PuiStockItem): PuiStockStatus {
    if (item.quantityAvailable <= 0) {
      return 'out_of_stock';
    }
    if (this.daysUntilExpiration(item.expirationDate) <= 60) {
      return 'expiring_soon';
    }
    if (item.quantityAvailable <= item.minThreshold) {
      return 'low_stock';
    }
    return 'in_stock';
  }

  daysUntilExpiration(isoDate: string): number {
    const exp = new Date(isoDate + 'T00:00:00');
    const now = new Date();
    return Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  }

  getStockById(id: string): PuiStockItem | undefined {
    return this.stocks().find((s) => s.id === id);
  }

  getMovementById(id: string): PuiMovement | undefined {
    return this.movements().find((m) => m.id === id);
  }

  getMovementsForProduct(productId: string): PuiMovement[] {
    return this.movements().filter((m) => m.productId === productId);
  }

  addStockItem(item: Omit<PuiStockItem, 'id'>): PuiStockItem {
    const created: PuiStockItem = {
      ...item,
      id: `prod-${Date.now()}`,
      tallManLabel: item.tallManLabel.trim() || item.dciName.trim(),
    };
    this.stocks.update((list) => [created, ...list]);
    this.ui.logAudit(
      'PUI_PRODUCT_CREATED',
      'success',
      `${created.tallManLabel} (${created.codeUcd})`,
      `Ajout catalogue · Stock initial ${created.quantityAvailable} ${created.unit} · Lot ${created.lotNumber}`,
    );
    this.ui.showToast(`Produit ajouté au stock PUI : ${created.tallManLabel}.`, 'success');
    return created;
  }

  updateStockItem(id: string, patch: Partial<Omit<PuiStockItem, 'id'>>): boolean {
    const existing = this.getStockById(id);
    if (!existing) return false;
    this.stocks.update((list) => list.map((s) => (s.id === id ? { ...s, ...patch } : s)));
    this.ui.logAudit(
      'PUI_PRODUCT_UPDATED',
      'info',
      `${patch.tallManLabel ?? existing.tallManLabel} (${existing.codeUcd})`,
      'Mise à jour fiche produit PUI',
    );
    this.ui.showToast('Fiche produit mise à jour.', 'success');
    return true;
  }

  recordMovement(input: CreateMovementInput): PuiMovement | null {
    const product = this.stocks().find((s) => s.id === input.productId);
    if (!product) {
      this.ui.showToast('Produit introuvable dans le catalogue PUI.', 'error');
      return null;
    }
    if (input.quantity <= 0) {
      this.ui.showToast('La quantité doit être supérieure à 0.', 'error');
      return null;
    }
    if (input.type === 'SORTIE' && input.quantity > product.quantityAvailable) {
      this.ui.showToast(
        `Stock insuffisant : seulement ${product.quantityAvailable} ${product.unit} disponibles.`,
        'error',
      );
      return null;
    }

    const delta = input.type === 'ENTREE' ? input.quantity : -input.quantity;
    this.stocks.update((list) =>
      list.map((s) =>
        s.id === product.id
          ? {
              ...s,
              quantityAvailable: Math.max(0, s.quantityAvailable + delta),
              lotNumber: input.lotNumber || s.lotNumber,
              expirationDate: input.expirationDate || s.expirationDate,
            }
          : s,
      ),
    );

    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const dateTime = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    const movement: PuiMovement = {
      id: `mov-${Date.now()}`,
      type: input.type,
      dateTime,
      productId: product.id,
      codeUcd: product.codeUcd,
      productLabel: `${product.tallManLabel} ${product.strength}`,
      lotNumber: input.lotNumber || product.lotNumber,
      expirationDate: input.expirationDate || product.expirationDate,
      quantity: input.quantity,
      unit: product.unit,
      counterparty:
        input.counterparty.trim() ||
        (input.type === 'ENTREE' ? product.supplier : 'Unité de soins'),
      reason: input.reason,
      referenceDoc:
        input.referenceDoc.trim() ||
        `${input.type === 'ENTREE' ? 'BL' : 'BS'}-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      operator: 'Dr. Claire Moreau',
      isNarcotic: product.isNarcotic,
    };

    this.movements.update((list) => [movement, ...list]);
    this.ui.logAudit(
      input.type === 'ENTREE' ? 'PUI_STOCK_IN' : 'PUI_STOCK_OUT',
      input.type === 'ENTREE' ? 'success' : 'info',
      `${product.tallManLabel} (${input.type === 'ENTREE' ? '+' : '-'}${input.quantity} ${product.unit})`,
      `${movement.reason} · ${movement.counterparty} · Lot ${movement.lotNumber}`,
    );
    this.ui.showToast(
      input.type === 'ENTREE'
        ? `Entrée enregistrée : +${input.quantity} ${product.unit} de ${product.tallManLabel}.`
        : `Sortie enregistrée : -${input.quantity} ${product.unit} de ${product.tallManLabel}.`,
      'success',
    );
    return movement;
  }
}
