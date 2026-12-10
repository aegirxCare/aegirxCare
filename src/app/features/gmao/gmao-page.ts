import { Component, inject, signal } from '@angular/core';
import { UiStateService } from '../../core/services/ui-state.service';
import { SideDrawer } from '../../shared/components/side-drawer/side-drawer';
import { StatusBadge } from '../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-gmao-page',
  imports: [StatusBadge, SideDrawer],
  template: `
    <div class="space-y-6">
      <div class="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 class="text-xl font-semibold tracking-tight">Maintenance · GMAO</h2>
          <p class="text-xs mt-1" style="color: var(--ac-text-muted);">
            Biomedical equipment tracking &amp; incident tickets
          </p>
        </div>

        <button type="button" class="ac-btn ac-btn-primary" (click)="drawerOpen.set(true)">
          Report fault
        </button>
      </div>

      <div class="ac-surface overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr
              class="text-[11px] font-medium uppercase tracking-wider border-b"
              style="border-color: var(--ac-border-hairline); color: var(--ac-text-muted);"
            >
              <th scope="col" class="px-5 py-3">Asset</th>
              <th scope="col" class="px-5 py-3">Equipment &amp; Location</th>
              <th scope="col" class="px-5 py-3">Maintenance</th>
              <th scope="col" class="px-5 py-3 text-right">Status</th>
            </tr>
          </thead>
          <tbody>
            @for (asset of state.gmaoAssets(); track asset.id) {
              <tr class="ac-row">
                <td class="px-5 py-3.5 ac-mono font-medium">{{ asset.id }}</td>
                <td class="px-5 py-3.5">
                  <div class="font-medium text-sm">{{ asset.name }}</div>
                  <div class="text-xs mt-0.5" style="color: var(--ac-text-muted);">
                    {{ asset.location }}
                  </div>
                </td>
                <td class="px-5 py-3.5 text-xs ac-mono" style="color: var(--ac-text-secondary);">
                  {{ asset.maintenanceInfo }}
                </td>
                <td class="px-5 py-3.5 text-right">
                  @switch (asset.status) {
                    @case ('operational') {
                      <app-status-badge tone="success">{{ asset.statusLabel }}</app-status-badge>
                    }
                    @case ('out_of_service') {
                      <app-status-badge tone="error">{{ asset.statusLabel }}</app-status-badge>
                    }
                    @default {
                      <app-status-badge tone="warning">{{ asset.statusLabel }}</app-status-badge>
                    }
                  }
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    <app-side-drawer
      [open]="drawerOpen()"
      title="Report equipment fault"
      subtitle="Routes to Biomedical Engineering"
      [dockBelowBanner]="false"
      (closed)="drawerOpen.set(false)"
    >
      <div class="space-y-4 text-xs">
        <div>
          <label for="gmao-id" class="block font-medium mb-1.5" style="color: var(--ac-text-secondary);">
            Asset tag
          </label>
          <input
            id="gmao-id"
            type="text"
            class="ac-input w-full ac-mono"
            [value]="assetId()"
            (input)="assetId.set($any($event.target).value)"
          />
        </div>
        <div>
          <label for="gmao-desc" class="block font-medium mb-1.5" style="color: var(--ac-text-secondary);">
            Description
          </label>
          <textarea
            id="gmao-desc"
            rows="3"
            class="ac-input w-full py-2"
            [value]="faultNote()"
            (input)="faultNote.set($any($event.target).value)"
          ></textarea>
        </div>
        <button type="button" class="ac-btn ac-btn-primary w-full" (click)="submitTicket()">
          Submit ticket
        </button>
      </div>
    </app-side-drawer>
  `,
})
export class GmaoPage {
  protected readonly state = inject(UiStateService);
  protected readonly drawerOpen = signal<boolean>(false);
  protected readonly assetId = signal<string>('PUMP-B204');
  protected readonly faultNote = signal<string>('Occlusion alarm triggering intermittently.');

  protected submitTicket(): void {
    const id = this.assetId().trim() || 'ASSET-NEW';
    const ticketNum = Math.floor(1100 + Math.random() * 899);
    this.state.gmaoAssets.update((list) => [
      {
        id,
        name: 'Reported Biomedical Device',
        location: 'Cardiology · Room 304B',
        maintenanceInfo: `Ticket #GMAO-${ticketNum} · ${this.faultNote()}`,
        status: 'out_of_service',
        statusLabel: 'Fault reported',
      },
      ...list.filter((a) => a.id !== id),
    ]);
    this.state.logAudit(
      'GMAO_TICKET_CREATED',
      'warning',
      `${id} · Ticket #GMAO-${ticketNum}`,
      this.faultNote(),
    );
    this.drawerOpen.set(false);
    this.state.showToast(`Ticket #GMAO-${ticketNum} created.`, 'success');
  }
}
