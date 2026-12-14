import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UiStateService } from '../../core/services/ui-state.service';

@Component({
  imports: [RouterLink],
  selector: 'app-header',
  styleUrl: './header.component.scss',
  templateUrl: './header.component.html',
})
export class Header {
  protected readonly state = inject(UiStateService);
  readonly etablissementName = input.required<string>();
  readonly breadcrumbData = input.required<{ section: string; page: string }>();
  readonly showPatientBannerData = input.required<boolean>();
}
