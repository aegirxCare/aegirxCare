import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PuiStoreService } from '../../services/pui-store.service';

@Component({
  selector: 'app-pui-stock-form',
  imports: [RouterLink],
  templateUrl: './pui-stock-form.component.html',
  styleUrl: './pui-stock-form.component.css',
})
export class PuiStockForm {
  private readonly store = inject(PuiStoreService);
  private readonly router = inject(Router);

  protected readonly dciName = signal('');
  protected readonly tallManLabel = signal('');
  protected readonly codeUcd = signal('');
  protected readonly dosageForm = signal('Comprimé');
  protected readonly strength = signal('');
  protected readonly unit = signal('boîtes');
  protected readonly quantityAvailable = signal(20);
  protected readonly minThreshold = signal(10);
  protected readonly lotNumber = signal('LOT-26-');
  protected readonly expirationDate = signal('2028-06-30');
  protected readonly location = signal('Rayon A · Étagère 01');
  protected readonly supplier = signal('');
  protected readonly therapeuticAlternative = signal('');
  protected readonly isNarcotic = signal(false);
  protected readonly isLasa = signal(false);
  protected readonly isHighAlert = signal(false);

  protected submit(event: Event): void {
    event.preventDefault();
    if (!this.dciName().trim() || !this.codeUcd().trim()) return;

    const created = this.store.addStockItem({
      dciName: this.dciName().trim(),
      tallManLabel: this.tallManLabel().trim() || this.dciName().trim(),
      codeUcd: this.codeUcd().trim(),
      dosageForm: this.dosageForm().trim(),
      strength: this.strength().trim(),
      unit: this.unit().trim() || 'unités',
      quantityAvailable: Math.max(0, this.quantityAvailable()),
      minThreshold: Math.max(0, this.minThreshold()),
      lotNumber: this.lotNumber().trim(),
      expirationDate: this.expirationDate(),
      location: this.location().trim(),
      supplier: this.supplier().trim() || 'Fournisseur hôpital',
      therapeuticAlternative: this.therapeuticAlternative().trim() || undefined,
      isNarcotic: this.isNarcotic(),
      isLasa: this.isLasa(),
      isHighAlert: this.isHighAlert() || this.isNarcotic(),
    });

    this.router.navigate(['/pui/stocks', created.id]);
  }
}
