import { CommonModule } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-admin-workspace-confirm-modal',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './workspace-confirm-modal.component.html',
})
export class AdminWorkspaceConfirmModalComponent {
  readonly isOpen = input<boolean>(false);
  readonly mode = input<'delete' | 'restore'>('delete');
  readonly isSubmitting = input<boolean>(false);
  readonly workspaceName = input<string>('');
  readonly workspaceSlug = input<string>('');

  readonly closed = output<void>();
  readonly confirmed = output<void>();

  close(): void {
    if (this.isSubmitting()) return;
    this.closed.emit();
  }

  confirm(): void {
    if (this.isSubmitting()) return;
    this.confirmed.emit();
  }
}
