import { Component, inject, input } from '@angular/core';
import { UiStateService } from '../../../../core/services/ui-state.service';

@Component({
  selector: 'app-footer-save-action',
  imports: [],
  templateUrl: './footer-save-action.component.html',
  styleUrl: './footer-save-action.component.scss',
})
export class FooterSaveAction {
  protected readonly uiState = inject(UiStateService);

  disabled = input<boolean>(false);
}
