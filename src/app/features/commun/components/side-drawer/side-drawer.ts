import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-side-drawer',
  templateUrl: './side-drawer.html',
  styleUrl: './side-drawer.scss',
})
export class SideDrawer {
  readonly open = input<boolean>(false);
  readonly title = input.required<string>();
  readonly subtitle = input<string>('');
  readonly dockBelowBanner = input<boolean>(true);
  readonly closed = output<void>();
}
