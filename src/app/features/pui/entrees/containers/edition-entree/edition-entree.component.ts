import { Component, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { PuiStoreService } from '../../../commun/services/pui-store.service';
import { SkeletonComponent } from '../../../../commun/components/skeleton/skeleton.component';

@Component({
  selector: 'app-edition-entree',
  imports: [RouterLink, SkeletonComponent],
  templateUrl: './edition-entree.component.html',
  styleUrl: './edition-entree.component.scss',
})
export class EditionEntreeComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly puiStore = inject(PuiStoreService);

  protected readonly loading = signal<boolean>(false);

  private readonly entryId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('id') ?? '')),
    { initialValue: this.route.snapshot.paramMap.get('id') ?? '' },
  );

  protected readonly entry = computed(() => {
    const id = this.entryId();
    return id ? this.puiStore.getMovementById(id) : undefined;
  });

  protected readonly counterparty = signal<string>('');
  protected readonly reason = signal<string>('');
  protected readonly referenceDoc = signal<string>('');
  protected readonly lotNumber = signal<string>('');
  protected readonly expirationDate = signal<string>('');
  protected readonly quantity = signal<number>(1);

  protected readonly reasonOptions = [
    'Livraison fournisseur',
    'Réception coffre stupéfiants',
    'Retour de service (non ouvert)',
  ];

  constructor() {
    effect(() => {
      const current = this.entry();
      if (current) {
        this.counterparty.set(current.counterparty);
        this.reason.set(current.reason);
        this.referenceDoc.set(current.referenceDoc);
        this.lotNumber.set(current.lotNumber);
        this.expirationDate.set(current.expirationDate);
        this.quantity.set(current.quantity);
      }
    });
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    const current = this.entry();
    if (!current) {
      return;
    }

    this.puiStore.movements.update((list) =>
      list.map((m) =>
        m.id === current.id
          ? {
              ...m,
              counterparty: this.counterparty().trim() || m.counterparty,
              reason: this.reason() || m.reason,
              referenceDoc: this.referenceDoc().trim() || m.referenceDoc,
              lotNumber: this.lotNumber().trim() || m.lotNumber,
              expirationDate: this.expirationDate() || m.expirationDate,
              quantity: Math.max(1, Number(this.quantity()) || m.quantity),
            }
          : m,
      ),
    );

    this.router.navigate(['/pui/entrees', current.id]);
  }
}
