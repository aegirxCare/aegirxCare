import { DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { SkeletonComponent } from '../../../../commun/components/skeleton/skeleton.component';
import { SortieDto } from '../../models/sortie.models';
import { SortieService } from '../../services/sortie.service';

@Component({
  selector: 'app-consultation-sortie',
  imports: [DatePipe, RouterLink, SkeletonComponent],
  templateUrl: './consultation-sortie.component.html',
  styleUrl: './consultation-sortie.component.scss',
})
export class ConsultationSortieComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly sortieApi = inject(SortieService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly loading = signal<boolean>(true);
  protected readonly sortie = signal<SortieDto | undefined>(undefined);

  constructor() {
    this.route.paramMap
      .pipe(
        map((params) => Number(params.get('id'))),
        tap(() => this.loading.set(true)),
        switchMap((id) => {
          if (!Number.isInteger(id) || id <= 0) {
            return of(undefined);
          }
          return this.sortieApi.getById(id).pipe(catchError(() => of(undefined)));
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((value) => {
        this.sortie.set(value);
        this.loading.set(false);
      });
  }

  protected statutLabel(statut?: string): string {
    switch (statut?.toUpperCase()) {
      case 'BROUILLON':
        return 'Brouillon';
      case 'PARTIELLE':
        return 'Sortie partielle';
      case 'VALIDEE':
        return 'Validée';
      case 'ANNULEE':
        return 'Annulée';
      default:
        return statut || 'Validée';
    }
  }

  protected statutBadgeClass(statut?: string): string {
    switch (statut?.toUpperCase()) {
      case 'VALIDEE':
        return 'badge-success badge-outline';
      case 'PARTIELLE':
        return 'badge-warning badge-outline';
      case 'ANNULEE':
        return 'badge-error badge-outline';
      default:
        return 'badge-ghost';
    }
  }
}
