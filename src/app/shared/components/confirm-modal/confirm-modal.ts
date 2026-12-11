import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  template: `
    @if (open()) {
      <div
        class="modal modal-open"
        [attr.role]="blocking() ? 'alertdialog' : 'dialog'"
        aria-modal="true"
        [attr.aria-label]="title()"
        (click)="onBackdropClick()"
      >
        <div
          class="modal-box max-w-md p-0 overflow-hidden bg-base-100 border border-base-300 shadow-2xl"
          (click)="$event.stopPropagation()"
        >
          <div class="px-5 py-3.5 border-b border-base-300 flex items-start justify-between gap-3">
            <div class="min-w-0">
              @if (variant() === 'hardstop') {
                <div class="text-[11px] uppercase tracking-wider font-semibold mb-1 text-base-content/60">
                  Blocage de sécurité clinique — Niveau 1
                </div>
              }
              <h3 class="font-semibold text-base leading-snug text-base-content">{{ title() }}</h3>
            </div>
            @if (!blocking()) {
              <button
                type="button"
                class="btn btn-ghost btn-xs btn-square"
                aria-label="Fermer la fenêtre"
                (click)="dismissed.emit()"
              >
                ✕
              </button>
            }
          </div>

          <div class="px-5 py-4 space-y-3 text-sm">
            <ng-content />
          </div>

          <div class="px-5 py-3 bg-base-200 border-t border-base-300 flex flex-wrap items-center justify-end gap-2">
            <ng-content select="[modal-footer]" />
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmModal {
  readonly open = input<boolean>(false);
  readonly title = input.required<string>();
  readonly variant = input<'standard' | 'destructive' | 'hardstop'>('standard');
  readonly blocking = input<boolean>(false);
  readonly dismissed = output<void>();

  protected onBackdropClick(): void {
    if (!this.blocking()) {
      this.dismissed.emit();
    }
  }
}
