import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-side-drawer',
  template: `
    @if (open()) {
      <aside
        class="fixed right-0 bottom-0 z-30 w-full max-w-md border-l flex flex-col"
        [style.top]="dockBelowBanner() ? '111px' : '48px'"
        style="
          background-color: var(--ac-bg-surface);
          border-color: var(--ac-border-subtle);
          box-shadow: -8px 0 28px rgba(0, 0, 0, 0.06);
        "
        role="dialog"
        aria-modal="false"
        [attr.aria-label]="title()"
      >
        <div
          class="flex items-center justify-between px-6 py-4 border-b"
          style="border-color: var(--ac-border-hairline);"
        >
          <div class="min-w-0">
            <h3 class="font-semibold text-sm tracking-tight truncate">{{ title() }}</h3>
            @if (subtitle()) {
              <div class="text-xs mt-0.5 truncate" style="color: var(--ac-text-muted);">
                {{ subtitle() }}
              </div>
            }
          </div>
          <button
            type="button"
            class="ac-btn ac-btn-ghost px-2 text-xs"
            aria-label="Close panel"
            (click)="closed.emit()"
          >
            ✕
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          <ng-content />
        </div>
      </aside>
    }
  `,
})
export class SideDrawer {
  readonly open = input<boolean>(false);
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly dockBelowBanner = input<boolean>(true);
  readonly closed = output<void>();
}
