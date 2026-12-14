import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { PuiStoreService } from '../../../commun/services/pui-store.service';
import { SkeletonComponent } from '../../../../commun/components/skeleton/skeleton.component';

interface DraftEntreeLine {
  uid: number;
  productId: string;
  lotNumber: string;
  expirationDate: string;
  quantity: number;
}

@Component({
  selector: 'app-creation-entree',
  imports: [RouterLink, SkeletonComponent],
  templateUrl: './creation-entree.component.html',
  styleUrl: './creation-entree.component.scss',
})
export class CreationEntreeComponent {
  private readonly router = inject(Router);
  protected readonly puiStore = inject(PuiStoreService);

  protected readonly loading = signal<boolean>(false);

  protected readonly counterparty = signal<string>('');
  protected readonly reason = signal<string>('Livraison fournisseur');
  protected readonly referenceDoc = signal<string>('');

  protected readonly reasonOptions = [
    'Livraison fournisseur',
    'Réception coffre stupéfiants',
    'Retour de service (non ouvert)',
  ];

  private nextUid = 2;

  protected readonly lines = signal<DraftEntreeLine[]>([
    {
      uid: 1,
      productId: this.puiStore.stocks()[0]?.id ?? '',
      lotNumber: '',
      expirationDate: '',
      quantity: 10,
    },
  ]);

  protected addLine(): void {
    const defaultProduct = this.puiStore.stocks()[0]?.id ?? '';
    this.lines.update((list) => [
      ...list,
      {
        uid: this.nextUid++,
        productId: defaultProduct,
        lotNumber: '',
        expirationDate: '',
        quantity: 1,
      },
    ]);
  }

  protected removeLine(uid: number): void {
    this.lines.update((list) => (list.length > 1 ? list.filter((l) => l.uid !== uid) : list));
  }

  protected updateLine<K extends keyof DraftEntreeLine>(
    uid: number,
    key: K,
    value: DraftEntreeLine[K],
  ): void {
    this.lines.update((list) => list.map((l) => (l.uid === uid ? { ...l, [key]: value } : l)));
  }

  protected onSubmit(event: Event): void {
    event.preventDefault();
    let createdAny = false;

    for (const line of this.lines()) {
      if (!line.productId || line.quantity <= 0) {
        continue;
      }
      const created = this.puiStore.recordMovement({
        type: 'ENTREE',
        productId: line.productId,
        quantity: Number(line.quantity),
        lotNumber: line.lotNumber,
        expirationDate: line.expirationDate,
        counterparty: this.counterparty(),
        reason: this.reason(),
        referenceDoc: this.referenceDoc(),
      });
      if (created) {
        createdAny = true;
      }
    }

    if (createdAny) {
      this.router.navigate(['/pui/entrees/recherche']);
    }
  }
}
