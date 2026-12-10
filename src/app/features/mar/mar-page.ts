import { Component, computed, inject } from '@angular/core';
import { UiStateService } from '../../core/services/ui-state.service';
import { StatusBadge } from '../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-mar-page',
  imports: [StatusBadge],
  template: `
    <div class="space-y-6">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="text-xl font-semibold tracking-tight">Care Plan · MAR</h2>
          <p class="text-xs mt-1" style="color: var(--ac-text-muted);">
            24-hour bedside medication administration schedule
          </p>
        </div>

        <div class="flex items-center gap-4 text-xs">
          <app-status-badge tone="success">Given</app-status-badge>
          <app-status-badge tone="info">Due now</app-status-badge>
          <app-status-badge tone="error">Overdue</app-status-badge>
        </div>
      </div>

      <div class="ac-surface overflow-x-auto">
        <table class="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr
              class="text-[11px] font-medium uppercase tracking-wider border-b"
              style="border-color: var(--ac-border-hairline); color: var(--ac-text-muted);"
            >
              <th scope="col" class="px-5 py-3 w-64">Medication</th>
              @for (hour of hours; track hour) {
                <th
                  scope="col"
                  class="px-3 py-3 text-center ac-mono"
                  [style.color]="
                    hour === '20:00' ? 'var(--ac-brand-primary)' : 'var(--ac-text-muted)'
                  "
                >
                  {{ hour }}
                </th>
              }
            </tr>
          </thead>
          <tbody>
            @for (row of patientMarRows(); track row.id) {
              <tr class="ac-row">
                <td class="px-5 py-3.5">
                  <div class="font-medium text-sm">
                    {{ row.medication }}
                    <span class="ac-mono ml-1.5" style="color: var(--ac-text-secondary);">
                      {{ row.dose }}
                    </span>
                  </div>
                  <div class="text-xs mt-0.5" style="color: var(--ac-text-muted);">
                    {{ row.routeNote }}
                  </div>
                </td>

                @for (slot of row.slots; track slot.time; let sIdx = $index) {
                  <td
                    class="px-3 py-3 text-center"
                    [style.background-color]="
                      slot.time === '20:00' ? 'var(--ac-bg-subtle)' : 'transparent'
                    "
                  >
                    @switch (slot.status) {
                      @case ('given') {
                        <app-status-badge tone="success">
                          {{ slot.label }}
                        </app-status-badge>
                      }
                      @case ('due') {
                        <button
                          type="button"
                          class="ac-btn ac-btn-primary text-xs"
                          (click)="administer(row.id, sIdx, row.medication + ' ' + row.dose)"
                        >
                          Give
                        </button>
                      }
                      @case ('overdue') {
                        <button
                          type="button"
                          class="ac-btn ac-btn-destructive text-xs"
                          (click)="administer(row.id, sIdx, row.medication + ' ' + row.dose)"
                        >
                          Overdue
                        </button>
                      }
                      @default {
                        <span class="text-xs" style="color: var(--ac-border-control);">·</span>
                      }
                    }
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class MarPage {
  protected readonly state = inject(UiStateService);
  protected readonly hours = ['08:00', '12:00', '16:00', '20:00', '00:00'];

  protected readonly patientMarRows = computed(() =>
    this.state.marRows().filter((r) => r.patientId === this.state.activePatient().id),
  );

  protected administer(rowId: string, slotIdx: number, medLabel: string): void {
    const pt = this.state.activePatient();
    this.state.marRows.update((rows) =>
      rows.map((r) => {
        if (r.id !== rowId) return r;
        const slots = r.slots.map((s, i) =>
          i === slotIdx
            ? { ...s, status: 'given' as const, label: '20:20', nurseInitials: 'C.M.' }
            : s,
        );
        return { ...r, slots };
      }),
    );
    this.state.logAudit(
      'MAR_ADMINISTERED',
      'success',
      `IPP ${pt.ipp} · ${medLabel}`,
      '5 Rights verified at bedside',
    );
    this.state.showToast(`${medLabel} marked administered.`, 'success');
  }
}
