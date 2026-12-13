import { CommonModule } from '@angular/common';
import { Component, computed, effect, input, output, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { AdminWorkspaceMemberItem } from '../../../../../../domain/models/admin.model';

@Component({
  selector: 'app-admin-transfer-owner-modal',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './transfer-owner-modal.component.html',
})
export class AdminTransferOwnerModalComponent {
  readonly isOpen = input<boolean>(false);
  readonly isSubmitting = input<boolean>(false);
  readonly workspaceName = input<string>('');
  readonly currentOwnerId = input<string>('');
  readonly currentOwnerUsername = input<string>('');
  readonly members = input<AdminWorkspaceMemberItem[]>([]);

  readonly closed = output<void>();
  readonly confirmed = output<string>();

  readonly selectedUserId = signal<string>('');

  readonly eligibleMembers = computed(() =>
    this.members().filter(
      (m) => m.userId !== this.currentOwnerId() && m.isActive && !m.isDeleted,
    ),
  );

  constructor() {
    effect(() => {
      if (this.isOpen()) {
        const candidates = this.eligibleMembers();
        this.selectedUserId.set(candidates.length > 0 ? candidates[0].userId : '');
      }
    });
  }

  selectMember(userId: string): void {
    if (this.isSubmitting()) return;
    this.selectedUserId.set(userId);
  }

  close(): void {
    if (this.isSubmitting()) return;
    this.closed.emit();
  }

  submit(): void {
    const newOwnerId = this.selectedUserId();
    if (!newOwnerId || this.isSubmitting()) return;
    this.confirmed.emit(newOwnerId);
  }
}
