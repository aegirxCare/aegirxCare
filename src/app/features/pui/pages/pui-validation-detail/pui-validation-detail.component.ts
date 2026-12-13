import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { UiStateService } from '../../../../core/services/ui-state.service';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-pui-validation-detail',
  imports: [RouterLink, StatusBadge],
  templateUrl: './pui-validation-detail.component.html',
  styleUrl: './pui-validation-detail.component.css',
})
export class PuiValidationDetail {
  protected readonly state = inject(UiStateService);
  private readonly route = inject(ActivatedRoute);

  private readonly itemId = toSignal(
    this.route.paramMap.pipe(map((p) => p.get('id') ?? '')),
    { initialValue: this.route.snapshot.paramMap.get('id') ?? '' },
  );

  protected readonly item = computed(() =>
    this.state.puiQueue().find((i) => i.id === this.itemId()),
  );

  protected readonly interventionNote = signal('');

  protected validate(): void {
    const target = this.item();
    if (!target) return;
    this.state.puiQueue.update((list) =>
      list.map((i) => (i.id === target.id ? { ...i, status: 'validated' as const } : i)),
    );
    this.state.logAudit('PUI_VALIDATED', 'success', `${target.patientName} · ${target.medication}`, 'Validation pharmaceutique complète');
    this.state.showToast(`Ordonnance validée pour ${target.patientName}.`, 'success');
  }

  protected sendIntervention(event: Event): void {
    event.preventDefault();
    const target = this.item();
    if (!target) return;
    const note = this.interventionNote().trim() || 'Adaptation posologique recommandée';
    this.state.puiQueue.update((list) =>
      list.map((i) => (i.id === target.id ? { ...i, status: 'intervened' as const } : i)),
    );
    this.state.logAudit('PUI_INTERVENTION', 'warning', `${target.patientName} · ${target.medication}`, note);
    this.state.showToast(`Intervention pharmaceutique envoyée : ${note}`, 'warning');
  }
}
