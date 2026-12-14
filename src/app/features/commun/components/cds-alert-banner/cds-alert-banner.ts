import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-cds-alert-banner',
  templateUrl: './cds-alert-banner.html',
  styleUrl: './cds-alert-banner.scss',
})
export class CdsAlertBanner {
  readonly tier = input<2 | 3>(2);
  readonly title = input.required<string>();
  readonly description = input.required<string>();
  readonly primaryLabel = input<string>('');
  readonly secondaryLabel = input<string>('');

  readonly primaryAction = output<void>();
  readonly secondaryAction = output<void>();
}
