import { CommonModule } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { AdminInspectCard } from '../../../../../../domain/models/admin.model';

@Component({
  selector: 'app-admin-card-inspect-modal',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  templateUrl: './card-inspect-modal.component.html',
})
export class AdminCardInspectModalComponent {
  readonly card = input<AdminInspectCard | null>(null);
  readonly columnTitle = input<string>('');
  readonly boardTitle = input<string>('');

  readonly closed = output<void>();

  getPriorityClass(priority: string): string {
    switch (priority.toLowerCase()) {
      case 'urgent':
        return 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800/50';
      case 'high':
        return 'bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-200 dark:border-orange-800/50';
      case 'medium':
        return 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800/50';
      default:
        return 'bg-slate-500/10 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700';
    }
  }

  getTypeClass(type: string): string {
    switch (type.toLowerCase()) {
      case 'bug':
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400';
      case 'story':
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400';
      case 'epic':
        return 'bg-purple-500/10 text-purple-600 dark:text-purple-400';
      default:
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400';
    }
  }
}
