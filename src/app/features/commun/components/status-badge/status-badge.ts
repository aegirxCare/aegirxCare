import { Component, computed, input } from '@angular/core';
import { SemanticTone } from '../../../../core/models/clinical.models';

@Component({
  selector: 'app-status-badge',
  templateUrl: './status-badge.html',
  styleUrl: './status-badge.scss',
})
export class StatusBadge {
  readonly tone = input<SemanticTone>('neutral');
  readonly showIcon = input<boolean>(true);
  readonly bordered = input<boolean>(true);

  protected readonly badgeClasses = computed(() => {
    return this.bordered()
      ? 'badge badge-sm badge-outline border-base-300 rounded-full gap-1.5 font-medium whitespace-nowrap text-base-content/80'
      : 'badge badge-sm badge-ghost rounded-full gap-1.5 font-medium whitespace-nowrap text-base-content/75';
  });
}
