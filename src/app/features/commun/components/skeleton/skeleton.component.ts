import { Component, computed, input } from '@angular/core';

export type SkeletonVariant = 'table' | 'form' | 'detail' | 'card' | 'lines';

@Component({
  selector: 'app-skeleton',
  templateUrl: './skeleton.component.html',
  styleUrl: './skeleton.component.scss',
})
export class SkeletonComponent {
  readonly variant = input<SkeletonVariant>('lines');
  readonly rows = input<number>(4);
  readonly columns = input<number>(6);

  protected readonly rowIndexes = computed(() =>
    Array.from({ length: Math.max(1, this.rows()) }, (_, i) => i),
  );

  protected readonly colIndexes = computed(() =>
    Array.from({ length: Math.max(1, this.columns()) }, (_, i) => i),
  );
}
