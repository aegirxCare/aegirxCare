import { Component, computed, input } from '@angular/core';
import { SemanticTone } from '../../../core/models/clinical.models';

@Component({
  selector: 'app-status-badge',
  template: `
    @if (bordered()) {
      <span
        class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap"
        [style.color]="color()"
        [style.background-color]="softBg()"
        [style.border]="'1px solid ' + borderColor()"
      >
        @if (showIcon()) {
          <span
            class="w-1.5 h-1.5 rounded-full shrink-0"
            [style.background-color]="color()"
            aria-hidden="true"
          ></span>
        }
        <ng-content />
      </span>
    } @else {
      <span
        class="inline-flex items-center gap-1.5 text-xs font-medium whitespace-nowrap"
        [style.color]="color()"
      >
        @if (showIcon()) {
          <span
            class="w-1.5 h-1.5 rounded-full shrink-0"
            [style.background-color]="color()"
            aria-hidden="true"
          ></span>
        }
        <ng-content />
      </span>
    }
  `,
})
export class StatusBadge {
  readonly tone = input<SemanticTone>('neutral');
  readonly showIcon = input<boolean>(true);
  readonly bordered = input<boolean>(false);

  protected readonly color = computed(() => {
    switch (this.tone()) {
      case 'success':
        return 'var(--ac-semantic-success)';
      case 'warning':
        return 'var(--ac-semantic-warning)';
      case 'error':
        return 'var(--ac-semantic-error)';
      case 'info':
        return 'var(--ac-semantic-info)';
      case 'allergy':
        return 'var(--ac-semantic-allergy)';
      default:
        return 'var(--ac-text-secondary)';
    }
  });

  protected readonly softBg = computed(() => {
    switch (this.tone()) {
      case 'success':
        return 'var(--ac-semantic-success-soft)';
      case 'warning':
        return 'var(--ac-semantic-warning-soft)';
      case 'error':
        return 'var(--ac-semantic-error-soft)';
      case 'info':
        return 'var(--ac-semantic-info-soft)';
      case 'allergy':
        return 'var(--ac-semantic-allergy-soft)';
      default:
        return 'var(--ac-bg-subtle)';
    }
  });

  protected readonly borderColor = computed(() => {
    switch (this.tone()) {
      case 'warning':
        return 'var(--ac-semantic-warning-border)';
      case 'allergy':
        return 'var(--ac-semantic-allergy-border)';
      default:
        return 'var(--ac-border-subtle)';
    }
  });
}
