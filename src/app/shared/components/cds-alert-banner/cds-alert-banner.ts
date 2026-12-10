import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-cds-alert-banner',
  template: `
    <div
      class="rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3"
      [style.background-color]="
        tier() === 2 ? 'var(--ac-semantic-warning-soft)' : 'var(--ac-semantic-info-soft)'
      "
      [style.border]="
        tier() === 2
          ? '1px solid var(--ac-semantic-warning-border)'
          : '1px solid var(--ac-border-subtle)'
      "
      role="region"
      [attr.aria-label]="'Tier ' + tier() + ' Clinical Alert'"
    >
      <div class="text-xs leading-relaxed min-w-0 flex-1">
        <span
          class="font-semibold mr-2"
          [style.color]="tier() === 2 ? 'var(--ac-semantic-warning)' : 'var(--ac-semantic-info)'"
        >
          {{ title() }}
        </span>
        <span style="color: var(--ac-text-secondary);">{{ description() }}</span>
      </div>

      <div class="flex items-center gap-3 shrink-0 text-xs">
        @if (secondaryLabel()) {
          <button
            type="button"
            class="font-medium cursor-pointer hover:underline"
            style="color: var(--ac-text-secondary);"
            (click)="secondaryAction.emit()"
          >
            {{ secondaryLabel() }}
          </button>
        }
        @if (primaryLabel()) {
          <button
            type="button"
            class="font-semibold cursor-pointer hover:underline"
            [style.color]="tier() === 2 ? 'var(--ac-semantic-warning)' : 'var(--ac-brand-primary)'"
            (click)="primaryAction.emit()"
          >
            {{ primaryLabel() }}
          </button>
        }
      </div>
    </div>
  `,
})
export class CdsAlertBanner {
  readonly tier = input<2 | 3>(2);
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly primaryLabel = input<string>('');
  readonly secondaryLabel = input<string>('');

  readonly primaryAction = output<void>();
  readonly secondaryAction = output<void>();
}
