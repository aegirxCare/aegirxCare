import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PuiMovement } from '../../../commun/models/pui.models';
import { SkeletonComponent } from '../../../../commun/components/skeleton/skeleton.component';

@Component({
  selector: 'app-result',
  imports: [RouterLink, SkeletonComponent],
  templateUrl: './result.component.html',
  styleUrl: './result.component.scss',
})
export class ResultComponent {
  readonly entries = input<PuiMovement[]>([]);
  readonly totalCount = input<number | null>(null);
  readonly loading = input<boolean>(false);
  readonly emptyTitle = input<string>('Aucune entrée trouvée');
  readonly emptyHint = input<string>(
    'Essayez d’élargir votre recherche ou de modifier les critères.',
  );
}
