import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-confirm-modal',
  templateUrl: './confirm-modal.html',
  styleUrl: './confirm-modal.scss',
})
export class ConfirmModal {
  readonly open = input<boolean>(false);
  readonly title = input.required<string>();
  readonly variant = input<'standard' | 'destructive' | 'hardstop'>('standard');
  readonly blocking = input<boolean>(false);
  readonly dismissed = output<void>();

  protected onBackdropClick(): void {
    if (!this.blocking()) {
      this.dismissed.emit();
    }
  }
}
