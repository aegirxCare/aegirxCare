import { DatePipe } from '@angular/common';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { SkeletonComponent } from '../../../../commun/components/skeleton/skeleton.component';
import { EntreeDto } from '../../models/entree.models';
import { EntreeApiService } from '../../services/entree-api.service';

@Component({
  selector: 'app-consultation-entree',
  imports: [DatePipe, RouterLink, SkeletonComponent],
  templateUrl: './consultation-entree.component.html',
  styleUrl: './consultation-entree.component.scss',
})
export class ConsultationEntreeComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly entreeApi = inject(EntreeApiService);
  private readonly destroyRef = inject(DestroyRef);

  protected readonly loading = signal<boolean>(true);
  protected readonly entree = signal<EntreeDto | undefined>(undefined);

  constructor() {
    this.route.paramMap
      .pipe(
        map((params) => Number(params.get('id'))),
        tap(() => this.loading.set(true)),
        switchMap((id) => {
          if (!Number.isInteger(id) || id <= 0) {
            return of(undefined);
          }
          return this.entreeApi.getById(id).pipe(catchError(() => of(undefined)));
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((value) => {
        this.entree.set(value);
        this.loading.set(false);
      });
  }

  protected statutLabel(statut: string): string {
    switch (statut?.toUpperCase()) {
      case 'BROUILLON':
        return 'Brouillon';
      case 'PARTIELLE':
        return 'Réception partielle';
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
}
