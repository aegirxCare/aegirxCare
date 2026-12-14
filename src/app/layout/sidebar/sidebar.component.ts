import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { isModuleEnabled } from '../../core/config/enabled-modules.config';
import { DensityMode } from '../../core/models/clinical.models';
import { UiStateService } from '../../core/services/ui-state.service';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-sidebar',
  styleUrl: './sidebar.component.scss',
  templateUrl: './sidebar.component.html',
})
export class Sidebar {
  protected readonly state = inject(UiStateService);
  protected readonly isModuleEnabled = isModuleEnabled;

  protected readonly densityOptions: { id: DensityMode; label: string }[] = [
    { id: 'compact', label: 'S' },
    { id: 'standard', label: 'M' },
    { id: 'touch', label: 'L' },
  ];
}
