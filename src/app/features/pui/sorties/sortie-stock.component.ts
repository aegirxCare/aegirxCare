import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  ActivatedRoute,
  ActivatedRouteSnapshot,
  NavigationEnd,
  Router,
  RouterLink,
  RouterOutlet,
} from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { HeaderPageComponent } from '../../commun/components/header-page/header-page.component';

interface SortiePageHeaderState {
  title: string;
  subtitle: string;
  showBack: boolean;
  showCreateAction: boolean;
}

@Component({
  selector: 'app-sortie-stock',
  imports: [RouterOutlet, RouterLink, HeaderPageComponent],
  templateUrl: './sortie-stock.component.html',
  styleUrl: './sortie-stock.component.scss',
})
export class SortieStockComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly header = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      startWith(null),
      map(() => this.resolvePageHeader()),
    ),
    { initialValue: this.resolvePageHeader() },
  );

  private resolvePageHeader(): SortiePageHeaderState {
    let active: ActivatedRouteSnapshot | null = this.route.snapshot;
    while (active?.firstChild) {
      active = active.firstChild;
    }

    const data = active?.data ?? {};
    return {
      title: (data['pageTitle'] as string | undefined) ?? active?.title ?? 'Sorties de stock',
      subtitle: (data['pageSubtitle'] as string | undefined) ?? '',
      showBack: Boolean(data['showBack']),
      showCreateAction: Boolean(data['showCreateAction']),
    };
  }
}
