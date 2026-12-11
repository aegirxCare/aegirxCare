import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-cds-alert-banner',
  template: `
    <div
      class="alert bg-base-100 border border-base-300 rounded flex flex-wrap items-start justify-between gap-3 py-3 px-4"
      role="region"
      [attr.aria-label]="'Alerte clinique de niveau ' + tier()"
    >
      <div class="flex items-start gap-2.5 min-w-0 flex-1">
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          class="shrink-0 mt-0.5 text-base-content/70"
          aria-hidden="true"
        >
          @if (tier() === 2) {
            <path d="M8 2L14.5 13.5H1.5L8 2Z" stroke-linejoin="round" />
            <path d="M8 6.2V9.3M8 11.4V11.6" stroke-linecap="round" />
          } @else {
            <circle cx="8" cy="8" r="6" />
            <path d="M8 7.2V11M8 5V5.2" stroke-linecap="round" />
          }
        </svg>

        <div class="text-[13px] leading-snug min-w-0">
          <div class="font-semibold text-base-content">{{ title() }}</div>
          <p class="mt-0.5 text-base-content/70">{{ description() }}</p>
        </div>
      </div>

      <div class="flex items-center gap-2 shrink-0">
        @if (secondaryLabel()) {
          <button
            type="button"
            class="btn btn-outline border-base-300 btn-xs h-7 px-2.5"
            (click)="secondaryAction.emit()"
          >
            {{ secondaryLabel() }}
          </button>
        }
        @if (primaryLabel()) {
          <button
            type="button"
            class="btn btn-neutral btn-xs h-7 px-2.5"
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
