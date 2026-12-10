import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { UiStateService } from '../../../core/services/ui-state.service';

interface CommandItem {
  label: string;
  category: string;
  action: () => void;
}

@Component({
  selector: 'app-command-palette',
  template: `
    @if (state.commandPaletteOpen()) {
      <div
        class="fixed inset-0 z-50 flex items-start justify-center pt-20 p-4"
        style="background: rgba(15, 23, 42, 0.52);"
        role="dialog"
        aria-modal="true"
        aria-label="Global Command Search"
        (click)="close()"
      >
        <div
          class="w-full max-w-lg rounded-xl overflow-hidden shadow-2xl border"
          style="background-color: var(--ac-bg-surface); border-color: var(--ac-border-subtle);"
          (click)="$event.stopPropagation()"
        >
          <div
            class="p-3 border-b flex items-center gap-2"
            style="border-color: var(--ac-border-subtle);"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              style="color: var(--ac-text-muted);"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              type="text"
              class="w-full bg-transparent outline-none text-sm"
              placeholder="Jump to module, patient IPP, or workstation action…"
              [value]="query()"
              (input)="onSearch($event)"
              autofocus
            />
            <button
              type="button"
              class="text-xs px-1.5 py-0.5 rounded border cursor-pointer"
              style="border-color: var(--ac-border-subtle); color: var(--ac-text-muted);"
              (click)="close()"
            >
              Esc
            </button>
          </div>

          <div class="p-2 max-h-72 overflow-y-auto space-y-1 text-xs">
            @for (item of filteredItems(); track item.label) {
              <button
                type="button"
                class="w-full flex items-center justify-between px-3 py-2 rounded-md text-left cursor-pointer hover:opacity-95"
                style="color: var(--ac-text-primary);"
                (click)="run(item)"
              >
                <span class="font-medium">{{ item.label }}</span>
                <span class="text-xs" style="color: var(--ac-text-muted);">{{ item.category }}</span>
              </button>
            } @empty {
              <div class="p-4 text-center" style="color: var(--ac-text-muted);">
                No matching patients, modules, or commands.
              </div>
            }
          </div>
        </div>
      </div>
    }
  `,
})
export class CommandPalette {
  protected readonly state = inject(UiStateService);
  private readonly router = inject(Router);
  protected readonly query = signal<string>('');

  private readonly allItems = computed<CommandItem[]>(() => [
    ...this.state.openPatients().map((pt, idx) => ({
      label: `Patient: ${this.state.formatPatientName(pt)} (IPP ${pt.ipp})`,
      category: 'DPI Record',
      action: () => {
        if (this.state.switchPatient(idx)) {
          this.router.navigateByUrl('/dpi');
        }
      },
    })),
    {
      label: 'Patient Chart & Active Prescriptions (DPI)',
      category: 'Clinical Care',
      action: () => this.router.navigateByUrl('/dpi'),
    },
    {
      label: '24-Hour Bedside Administration Timeline (MAR)',
      category: 'Clinical Care',
      action: () => this.router.navigateByUrl('/mar'),
    },
    {
      label: 'Hospital Pharmacy Validation Queue (PUI)',
      category: 'Clinical Care',
      action: () => this.router.navigateByUrl('/pui'),
    },
    {
      label: 'Biomedical Maintenance & Assets (GMAO)',
      category: 'Operations',
      action: () => this.router.navigateByUrl('/gmao'),
    },
    {
      label: 'Immutable HDS / GDPR Audit Trail (Qualité)',
      category: 'Operations',
      action: () => this.router.navigateByUrl('/qualite'),
    },
    {
      label: 'Toggle Daylight / Night-Shift Dark Mode',
      category: 'Ergonomics',
      action: () => this.state.toggleTheme(),
    },
    {
      label: 'Instant HDS Workstation Privacy Lock',
      category: 'Security',
      action: () => this.state.lockWorkstation(),
    },
  ]);

  protected readonly filteredItems = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.allItems();
    return this.allItems().filter(
      (i) => i.label.toLowerCase().includes(q) || i.category.toLowerCase().includes(q),
    );
  });

  protected onSearch(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  protected run(item: CommandItem): void {
    item.action();
    this.close();
  }

  protected close(): void {
    this.query.set('');
    this.state.commandPaletteOpen.set(false);
  }
}
