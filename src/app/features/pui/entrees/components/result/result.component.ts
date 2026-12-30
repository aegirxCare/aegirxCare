import { DatePipe } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SkeletonComponent } from '../../../../commun/components/skeleton/skeleton.component';
import { EntreeDto } from '../../models/entree.models';

@Component({
  selector: 'app-result',
  imports: [DatePipe, RouterLink, SkeletonComponent],
  templateUrl: './result.component.html',
  styleUrl: './result.component.scss',
})
export class ResultComponent {
  readonly entries = input<EntreeDto[]>([]);
  readonly totalCount = input<number | null>(null);
  readonly offset = input<number>(0);
  readonly limit = input<number>(15);
  readonly loading = input<boolean>(false);
  readonly errorMessage = input<string | null>(null);
  readonly emptyTitle = input<string>('Aucune entrée trouvée');
  readonly emptyHint = input<string>(
    'Essayez d’élargir votre recherche ou de modifier les critères.',
  );

  readonly offsetChange = output<number>();

  protected readonly hasPrevious = computed(() => this.offset() > 0);
  protected readonly hasNext = computed(() => {
    const total = this.totalCount();
    return total !== null && this.offset() + this.entries().length < total;
  });

  protected statutLabel(statut: string): string {
    switch (statut?.toUpperCase()) {
      case 'BROUILLON':
        return 'Brouillon';
      case 'PARTIELLE':
        return 'Partielle';
      case 'RECEPTIONNEE':
        return 'Réceptionnée';
      case 'ANNULEE':
        return 'Annulée';
      default:
        return statut || '—';
    }
  }

  protected statutBadgeClass(statut: string): string {
    switch (statut?.toUpperCase()) {
      case 'RECEPTIONNEE':
        return 'badge-success badge-outline';
      case 'PARTIELLE':
        return 'badge-warning badge-outline';
      case 'ANNULEE':
        return 'badge-error badge-outline';
      default:
        return 'badge-ghost';
    }
  }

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
