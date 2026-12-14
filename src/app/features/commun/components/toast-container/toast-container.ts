import { Component, inject } from '@angular/core';
import { UiStateService } from '../../../../core/services/ui-state.service';

@Component({
  selector: 'app-toast-container',
  templateUrl: './toast-container.html',
  styleUrl: './toast-container.scss',
})
export class ToastContainer {
  protected readonly state = inject(UiStateService);
}
