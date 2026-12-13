import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { UiStateService } from '../../../../core/services/ui-state.service';
import { PuiQueueItem } from '../../../../core/models/clinical.models';

@Component({
  selector: 'app-pui-validation-form',
  imports: [RouterLink],
  templateUrl: './pui-validation-form.component.html',
  styleUrl: './pui-validation-form.component.css',
})
export class PuiValidationForm {
  private readonly state = inject(UiStateService);
  private readonly router = inject(Router);

  protected readonly patientName = signal('');
  protected readonly unitMeta = signal('Cardiologie · 3e étage · eGFR 68 mL/min');
  protected readonly medication = signal('');
  protected readonly dailyDose = signal('');
  protected readonly isLasa = signal(false);
  protected readonly alertType = signal<'success' | 'warning' | 'error'>('success');
  protected readonly alertLabel = signal('En stock · Contrôle standard');

  protected submit(event: Event): void {
    event.preventDefault();
    if (!this.patientName().trim() || !this.medication().trim()) return;

    const item: PuiQueueItem = {
      id: `pui-${Date.now()}`,
      patientName: this.patientName().trim(),
      unitMeta: this.unitMeta().trim(),
      medication: this.medication().trim(),
      isLasa: this.isLasa(),
      dailyDose: this.dailyDose().trim() || '1 g / 24h',
      alertType: this.alertType(),
      alertLabel: this.alertLabel().trim() || 'À analyser',
      status: 'pending',
    };

    this.state.puiQueue.update((list) => [item, ...list]);
    this.state.logAudit('PUI_ORDER_CREATED', 'info', `${item.patientName} · ${item.medication}`, 'Ajout à la file de validation PUI');
    this.state.showToast('Demande ajoutée à la file de validation.', 'success');
    this.router.navigate(['/pui/validation', item.id]);
  }
}
