import { Component, inject } from '@angular/core';
import { UiStateService } from '../../core/services/ui-state.service';
import { StatusBadge } from '../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-qualite-page',
  imports: [StatusBadge],
  template: `
    <div class="space-y-6">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="text-xl font-semibold tracking-tight">Quality &amp; Audit</h2>
          <p class="text-xs mt-1" style="color: var(--ac-text-muted);">
            Immutable HDS / GDPR clinical &amp; security log
          </p>
        </div>

        <app-status-badge tone="success">PGSSI-S Verified</app-status-badge>
      </div>

      <!-- Quiet Single-Surface Metric Strip -->
      <div
        class="ac-surface grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x"
        style="border-color: var(--ac-border-hairline);"
      >
        <div class="p-5">
          <div class="text-xs" style="color: var(--ac-text-muted);">Session audit events</div>
          <div class="ac-mono text-2xl font-semibold tracking-tight mt-1">
            {{ state.auditLogs().length }}
          </div>
        </div>
        <div class="p-5">
          <div class="text-xs" style="color: var(--ac-text-muted);">CDS alert override rate</div>
          <div
            class="ac-mono text-2xl font-semibold tracking-tight mt-1"
            style="color: var(--ac-semantic-success);"
          >
            24.6%
          </div>
        </div>
        <div class="p-5">
          <div class="text-xs" style="color: var(--ac-text-muted);">INS qualification rate</div>
          <div class="ac-mono text-2xl font-semibold tracking-tight mt-1">96.2%</div>
        </div>
      </div>

      <div class="ac-surface overflow-x-auto">
        <table class="w-full text-left border-collapse text-xs">
          <thead>
            <tr
              class="text-[11px] font-medium uppercase tracking-wider border-b"
              style="border-color: var(--ac-border-hairline); color: var(--ac-text-muted);"
            >
              <th scope="col" class="px-5 py-3">Timestamp</th>
              <th scope="col" class="px-5 py-3">User</th>
              <th scope="col" class="px-5 py-3">Event</th>
              <th scope="col" class="px-5 py-3">Resource</th>
              <th scope="col" class="px-5 py-3">Note</th>
            </tr>
          </thead>
          <tbody>
            @for (entry of state.auditLogs(); track entry.id) {
              <tr class="ac-row">
                <td class="px-5 py-3 ac-mono whitespace-nowrap" style="color: var(--ac-text-muted);">
                  {{ entry.timestamp }}
                </td>
                <td class="px-5 py-3 whitespace-nowrap font-medium">{{ entry.user }}</td>
                <td class="px-5 py-3">
                  <app-status-badge [tone]="entry.tone">{{ entry.action }}</app-status-badge>
                </td>
                <td class="px-5 py-3 ac-mono">{{ entry.target }}</td>
                <td class="px-5 py-3" style="color: var(--ac-text-secondary);">
                  {{ entry.justification }}
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class QualitePage {
  protected readonly state = inject(UiStateService);
}
