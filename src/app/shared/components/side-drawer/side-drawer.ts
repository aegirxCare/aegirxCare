import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-side-drawer',
  template: `
    @if (open()) {
      <aside
        [class]="
          dockBelowBanner()
            ? 'fixed right-0 bottom-0 top-[111px] z-30 w-full max-w-md bg-base-100 border-l border-base-300 shadow-xl flex flex-col'
            : 'fixed right-0 bottom-0 top-12 z-30 w-full max-w-md bg-base-100 border-l border-base-300 shadow-xl flex flex-col'
        "
        role="dialog"
        aria-modal="false"
        [attr.aria-label]="title()"
      >
        <div class="flex items-center justify-between px-5 py-3.5 bg-base-200 border-b border-base-300">
          <div class="min-w-0">
            <h3 class="font-semibold text-sm tracking-tight truncate text-base-content">{{ title() }}</h3>
            @if (subtitle()) {
              <div class="text-xs font-mono mt-0.5 truncate text-base-content/60">
                {{ subtitle() }}
              </div>
            }
          </div>
          <button
            type="button"
            class="btn btn-ghost btn-xs btn-square"
            aria-label="Fermer le panneau"
            (click)="closed.emit()"
          >
            ✕
          </button>
        </div>

        <div class="flex-1 overflow-y-auto px-5 py-4 space-y-4">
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
