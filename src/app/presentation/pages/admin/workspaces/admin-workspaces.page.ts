import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { GetAdminWorkspacesUseCase } from '../../../../application/admin/get-admin-workspaces.use-case';
import { NotificationService } from '../../../../application/shared/notification.service';
import { AdminWorkspaceItem } from '../../../../domain/models/admin.model';
import { LayoutService } from '../../../layouts/layout.service';

@Component({
  selector: 'app-admin-workspaces',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './admin-workspaces.page.html',
})
export class AdminWorkspacesPage implements OnInit {
  private readonly getWorkspacesUseCase = inject(GetAdminWorkspacesUseCase);
  private readonly layoutService = inject(LayoutService);
  private readonly notifications = inject(NotificationService);

  readonly workspaces = signal<AdminWorkspaceItem[]>([]);
  readonly isLoading = signal<boolean>(false);
  readonly searchQuery = signal<string>('');
  readonly pageIndex = signal<number>(1);
  readonly pageSize = 10;
  readonly totalCount = signal<number>(0);
  readonly totalPages = signal<number>(1);

  private searchTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.layoutService.setSidebar('admin');
    this.loadWorkspaces();
  }

  loadWorkspaces(): void {
    this.isLoading.set(true);
    this.getWorkspacesUseCase
      .execute({
        search: this.searchQuery() || undefined,
        pageIndex: this.pageIndex(),
        pageSize: this.pageSize,
      })
      .subscribe({
        next: (res) => {
          this.workspaces.set(res.items || []);
          this.totalCount.set(res.totalCount);
          this.pageIndex.set(Math.max(1, res.pageIndex));
          this.totalPages.set(Math.max(1, res.totalPages));
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
          this.notifications.error('Không thể tải danh sách không gian làm việc.');
        },
      });
  }

  onSearchChange(value: string): void {
    this.searchQuery.set(value);
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => {
      this.pageIndex.set(1);
      this.loadWorkspaces();
    }, 300);
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this.pageIndex()) return;
    this.pageIndex.set(page);
    this.loadWorkspaces();
  }
}
