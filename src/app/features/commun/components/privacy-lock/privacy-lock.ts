import { Component, inject } from '@angular/core';
import { UiStateService } from '../../../../core/services/ui-state.service';

@Component({
  selector: 'app-privacy-lock',
  templateUrl: './privacy-lock.html',
  styleUrl: './privacy-lock.scss',
})
export class PrivacyLock {
  protected readonly state = inject(UiStateService);
}
