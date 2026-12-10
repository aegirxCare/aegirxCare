import { Component, inject } from '@angular/core';
import { UiStateService } from '../../../core/services/ui-state.service';

@Component({
  selector: 'app-privacy-lock',
  template: `
    @if (state.isLocked()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center p-6"
        style="background-color: var(--ac-bg-canvas);"
        role="alertdialog"
        aria-modal="true"
        aria-label="HDS Workstation Privacy Lock"
      >
        <div class="ac-surface max-w-sm w-full p-8 text-center space-y-5">
          <div class="space-y-1.5">
            <div class="text-xs uppercase tracking-wider font-medium" style="color: var(--ac-text-muted);">
              AegirxCare · HDS Lock
            </div>
            <h2 class="text-base font-semibold tracking-tight">Workstation Locked</h2>
            <p class="text-xs leading-relaxed" style="color: var(--ac-text-secondary);">
              Patient information is hidden. Unsaved drafts for Dr. Claire Moreau are preserved.
            </p>
          </div>

          <button
            type="button"
            class="ac-btn ac-btn-primary w-full"
            (click)="state.unlockWorkstation()"
          >
            Unlock with e-CPS
          </button>
        </div>
      </div>
    }
  `,
})
export class PrivacyLock {
  protected readonly state = inject(UiStateService);
}
