import { Component, inject } from '@angular/core';
import { UiStateService } from '../../../core/services/ui-state.service';

@Component({
  selector: 'app-privacy-lock',
  template: `
    @if (state.isLocked()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center p-6 bg-base-100"
        role="alertdialog"
        aria-modal="true"
        aria-label="Verrouillage de confidentialité HDS"
      >
        <div class="w-full max-w-sm space-y-5">
          <div class="flex flex-col items-center gap-2 text-center">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" class="text-base-content" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <path d="M12 8V16M8 12H16" stroke-linecap="round" />
            </svg>
            <div class="text-xl font-bold tracking-tight text-base-content">AegirxCare</div>
            <div class="text-xs text-base-content/60">
              CHU Saint-Léon · Poste clinique HDS
            </div>
          </div>

          <div class="card bg-base-100 border border-base-300">
            <div class="card-body p-6 text-center space-y-4">
              <div class="space-y-1.5">
                <h2 class="text-base font-bold tracking-tight">Poste verrouillé</h2>
                <p class="text-[13px] leading-relaxed text-base-content/75">
                  Les données patients sont masquées. Les brouillons en cours du Dr. Claire Moreau sont conservés.
                </p>
              </div>

              <button
                type="button"
                class="btn btn-neutral btn-sm w-full"
                (click)="state.unlockWorkstation()"
              >
                Déverrouiller avec e-CPS
              </button>
            </div>
          </div>
        </div>
      </div>
    }
  `,
})
export class PrivacyLock {
  protected readonly state = inject(UiStateService);
}
