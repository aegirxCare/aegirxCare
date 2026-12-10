import { Component, inject } from '@angular/core';
import { UiStateService } from '../../core/services/ui-state.service';
import { PuiQueueItem } from '../../core/models/clinical.models';
import { StatusBadge } from '../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-pui-page',
  imports: [StatusBadge],
  template: `
    <div class="space-y-6">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="text-xl font-semibold tracking-tight">Pharmacy · PUI</h2>
          <p class="text-xs mt-1" style="color: var(--ac-text-muted);">
            {{ state.pendingPuiCount() }} inpatient orders awaiting pharmaceutical validation
          </p>
        </div>
      </div>

      <div class="ac-surface overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr
              class="text-[11px] font-medium uppercase tracking-wider border-b"
              style="border-color: var(--ac-border-hairline); color: var(--ac-text-muted);"
            >
              <th scope="col" class="px-5 py-3">Patient</th>
              <th scope="col" class="px-5 py-3">Medication</th>
              <th scope="col" class="px-5 py-3 text-right">Daily Dose</th>
              <th scope="col" class="px-5 py-3">Status</th>
              <th scope="col" class="px-5 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            @for (item of state.puiQueue(); track item.id) {
              <tr class="ac-row">
                <td class="px-5 py-3.5">
                  <div class="font-medium text-sm">{{ item.patientName }}</div>
                  <div class="text-xs ac-mono mt-0.5" style="color: var(--ac-text-muted);">
                    {{ item.unitMeta }}
                  </div>
                </td>

                <td class="px-5 py-3.5">
                  <div class="font-medium text-sm">{{ item.medication }}</div>
                  @if (item.isLasa) {
                    <div class="text-xs mt-0.5" style="color: var(--ac-semantic-allergy);">
                      LASA drug
                    </div>
                  }
                </td>

                <td class="px-5 py-3.5 text-right ac-mono font-medium whitespace-nowrap">
                  {{ item.dailyDose }}
                </td>

                <td class="px-5 py-3.5">
                  <app-status-badge [tone]="item.alertType">{{ item.alertLabel }}</app-status-badge>
                </td>

                <td class="px-5 py-3.5 text-right whitespace-nowrap">
                  @if (item.status === 'validated') {
                    <app-status-badge tone="success">Validated</app-status-badge>
                  } @else if (item.status === 'intervened') {
                    <app-status-badge tone="warning">Intervention sent</app-status-badge>
                  } @else {
                    <div class="inline-flex items-center gap-2">
                      @if (item.alertType !== 'error') {
                        <button
                          type="button"
                          class="ac-btn ac-btn-primary"
                          (click)="validateItem(item)"
                        >
                          Validate
                        </button>
                      }
                      <button
                        type="button"
                        class="ac-btn ac-btn-secondary"
                        (click)="interveneItem(item)"
                      >
                        {{ item.alertType === 'error' ? 'Alternative' : 'Intervene' }}
                      </button>
                    </div>
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class PuiPage {
  protected readonly state = inject(UiStateService);

  protected validateItem(item: PuiQueueItem): void {
    this.state.puiQueue.update((list) =>
      list.map((i) => (i.id === item.id ? { ...i, status: 'validated' as const } : i)),
    );
    this.state.logAudit(
      'PUI_VALIDATED',
      'success',
      `${item.patientName} · ${item.medication}`,
      'Pharmaceutical check approved',
    );
    this.state.showToast(`Validated ${item.medication}.`, 'success');
  }

  protected interveneItem(item: PuiQueueItem): void {
    this.state.puiQueue.update((list) =>
      list.map((i) => (i.id === item.id ? { ...i, status: 'intervened' as const } : i)),
    );
    this.state.logAudit(
      'PUI_INTERVENTION',
      'warning',
      `${item.patientName} · ${item.medication}`,
      'Pharmaceutical intervention sent to prescriber',
    );
    this.state.showToast(`Intervention sent for ${item.medication}.`, 'warning');
  }
}
