import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SkeletonComponent } from '../../../../commun/components/skeleton/skeleton.component';
import { SortieDto } from '../../models/sortie.models';

@Component({
  selector: 'app-result',
  imports: [DatePipe, RouterLink, SkeletonComponent],
  templateUrl: './result.component.html',
  styleUrl: './result.component.scss',
})
export class ResultComponent {
  readonly entries = input<SortieDto[]>([]);
  readonly totalCount = input<number | null>(null);
  readonly offset = input<number>(0);
  readonly limit = input<number>(15);
  readonly loading = input<boolean>(false);
  readonly errorMessage = input<string | null>(null);
  readonly emptyTitle = input<string>('Aucune sortie trouvée');
  readonly emptyHint = input<string>(
    'Essayez d’élargir votre recherche ou de modifier les critères.',
  );

  readonly offsetChange = output<number>();

  protected readonly hasPrevious = computed(() => this.offset() > 0);
  protected readonly hasNext = computed(() => {
    const total = this.totalCount();
    return total !== null && this.offset() + this.entries().length < total;
  });

  protected goPrevious(): void {
    if (!this.hasPrevious()) {
      return;
    }
    this.offsetChange.emit(Math.max(0, this.offset() - this.limit()));
  }

  protected goNext(): void {
    if (!this.hasNext()) {
      return;
    }
    this.offsetChange.emit(this.offset() + this.limit());
  }
}
