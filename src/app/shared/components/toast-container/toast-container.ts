import { Component, inject } from '@angular/core';
import { UiStateService } from '../../../core/services/ui-state.service';

@Component({
  selector: 'app-toast-container',
  template: `
    <div class="toast toast-end toast-bottom z-50 max-w-sm" aria-live="polite" role="status">
      @for (toast of state.toasts(); track toast.id) {
        <div class="alert bg-base-100 text-base-content border border-base-300 shadow-md py-2.5 px-3.5 text-xs flex items-center justify-between gap-3 rounded">
          <span class="flex items-center gap-2">
            <span class="w-1.5 h-1.5 rounded-full bg-base-content/50 shrink-0" aria-hidden="true"></span>
            <span>{{ toast.message }}</span>
          </span>
          <button
            type="button"
            class="btn btn-ghost btn-xs btn-square text-base-content/60"
            aria-label="Fermer la notification"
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
