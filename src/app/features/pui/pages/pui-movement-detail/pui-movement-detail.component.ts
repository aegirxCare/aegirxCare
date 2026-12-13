import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { PuiStoreService } from '../../services/pui-store.service';
import { StatusBadge } from '../../../../shared/components/status-badge/status-badge';

@Component({
  selector: 'app-pui-movement-detail',
  imports: [RouterLink, StatusBadge],
  templateUrl: './pui-movement-detail.component.html',
  styleUrl: './pui-movement-detail.component.css',
})
export class PuiMovementDetail {
  protected readonly store = inject(PuiStoreService);
  private readonly route = inject(ActivatedRoute);

  private readonly movId = toSignal(
    this.route.paramMap.pipe(map((p) => p.get('id') ?? '')),
    { initialValue: this.route.snapshot.paramMap.get('id') ?? '' },
  );

  protected readonly movement = computed(() => this.store.getMovementById(this.movId()));
  protected readonly isEntry = computed(() => this.movement()?.type === 'ENTREE');
  protected readonly backRoute = computed(() => (this.isEntry() ? '/pui/entrees' : '/pui/sorties'));
}
