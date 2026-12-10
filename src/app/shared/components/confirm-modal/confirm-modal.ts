import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  template: `
    @if (open()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        style="background: rgba(20, 20, 22, 0.42); backdrop-filter: blur(4px);"
        [attr.role]="blocking() ? 'alertdialog' : 'dialog'"
        aria-modal="true"
        [attr.aria-label]="title()"
        (click)="onBackdropClick()"
      >
        <div
          class="w-full max-w-md rounded-xl overflow-hidden border"
          style="
            background-color: var(--ac-bg-surface);
            border-color: var(--ac-border-subtle);
            box-shadow: 0 20px 50px rgba(0, 0, 0, 0.16);
          "
          (click)="$event.stopPropagation()"
        >
          <div class="px-6 pt-5 pb-2">
            @if (variant() === 'hardstop') {
              <div
                class="text-[11px] uppercase tracking-wider font-semibold mb-1"
                style="color: var(--ac-semantic-allergy);"
              >
                Tier 1 Clinical Safety Block
              </div>
            }
            <h3 class="font-semibold text-[15px] tracking-tight">{{ title() }}</h3>
          </div>

          <div class="px-6 py-3 space-y-3 text-sm">
            <ng-content />
          </div>

          <div
            class="px-6 py-3.5 border-t flex flex-wrap items-center justify-end gap-2"
            style="background-color: var(--ac-bg-subtle); border-color: var(--ac-border-hairline);"
          >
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
