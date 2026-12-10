import { Component, inject } from '@angular/core';
import { UiStateService } from '../../../core/services/ui-state.service';

@Component({
  selector: 'app-toast-container',
  template: `
    <div class="fixed bottom-5 right-5 z-50 space-y-2 max-w-sm" aria-live="polite" role="status">
      @for (toast of state.toasts(); track toast.id) {
        <div
          class="px-3.5 py-2.5 rounded-lg text-xs flex items-center justify-between gap-3 border"
          style="
            background-color: var(--ac-bg-surface);
            border-color: var(--ac-border-subtle);
            color: var(--ac-text-primary);
            box-shadow: 0 8px 24px rgba(0, 0, 0, 0.08);
          "
        >
          <span class="flex items-center gap-2">
            <span
              class="w-1.5 h-1.5 rounded-full shrink-0"
              [style.background-color]="'var(--ac-semantic-' + toast.tone + ')'"
              aria-hidden="true"
            ></span>
            <span>{{ toast.message }}</span>
          </span>
          <button
            type="button"
            class="opacity-50 hover:opacity-100 cursor-pointer shrink-0"
            aria-label="Dismiss notification"
            (click)="state.dismissToast(toast.id)"
          >
            ✕
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastContainer {
  protected readonly state = inject(UiStateService);
}
