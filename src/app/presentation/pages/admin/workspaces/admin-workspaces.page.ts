import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterLink } from '@angular/router';
import { merge, Subject } from 'rxjs';
import { AdminDeleteWorkspaceUseCase } from '../../../../application/admin/admin-delete-workspace.use-case';
import { AdminRestoreWorkspaceUseCase } from '../../../../application/admin/admin-restore-workspace.use-case';
import { AdminUpdateWorkspaceUseCase } from '../../../../application/admin/admin-update-workspace.use-case';
import { GetAdminWorkspacesUseCase } from '../../../../application/admin/get-admin-workspaces.use-case';
import { NotificationService } from '../../../../application/shared/notification.service';
import { StoreRequestRunner } from '../../../../application/state/store-request.util';
import {
  AdminUpdateWorkspaceRequest,
  AdminWorkspaceItem,
} from '../../../../domain/models/admin.model';
import { LayoutService } from '../../../layouts/layout.service';
import { AdminWorkspaceConfirmModalComponent } from './components/workspace-confirm-modal/workspace-confirm-modal.component';
import { AdminWorkspaceEditModalComponent } from './components/workspace-edit-modal/workspace-edit-modal.component';

type WorkspaceStatusFilter = 'active' | 'deleted';

interface ConfirmWorkspaceAction {
  workspace: AdminWorkspaceItem;
  mode: 'delete' | 'restore';
}

@Component({
  selector: 'app-admin-workspaces',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatIconModule,
    MatTooltipModule,
    AdminWorkspaceEditModalComponent,
    AdminWorkspaceConfirmModalComponent,
  ],
  templateUrl: './admin-workspaces.page.html',
})
export class AdminWorkspacesPage implements OnInit, OnDestroy {
  private readonly getWorkspacesUseCase = inject(GetAdminWorkspacesUseCase);
  private readonly updateWorkspaceUseCase = inject(AdminUpdateWorkspaceUseCase);
  private readonly deleteWorkspaceUseCase = inject(AdminDeleteWorkspaceUseCase);
  private readonly restoreWorkspaceUseCase = inject(AdminRestoreWorkspaceUseCase);
  private readonly requests = inject(StoreRequestRunner);
  private readonly notifications = inject(NotificationService);
  private readonly layoutService = inject(LayoutService);

  private readonly cancel$ = new Subject<void>();
  private readonly destroy$ = new Subject<void>();
  private searchTimer: ReturnType<typeof setTimeout> | null = null;

  readonly workspaces = signal<AdminWorkspaceItem[]>([]);
  readonly isLoading = signal<boolean>(false);
  readonly isSubmitting = signal<boolean>(false);
  readonly searchQuery = signal<string>('');
  readonly statusFilter = signal<WorkspaceStatusFilter>('active');
  readonly pageIndex = signal<number>(1);
  readonly pageSize = 10;
  readonly totalCount = signal<number>(0);
  readonly totalPages = signal<number>(1);

  readonly editingWorkspace = signal<AdminWorkspaceItem | null>(null);
  readonly confirmAction = signal<ConfirmWorkspaceAction | null>(null);

  ngOnInit(): void {
    this.layoutService.setSidebar('admin');
    this.loadWorkspaces();
  }

  ngOnDestroy(): void {
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.cancel$.next();
    this.cancel$.complete();
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadWorkspaces(): void {
    this.cancel$.next();
    this.requests.run({
      loading: this.isLoading,
      request$: this.getWorkspacesUseCase.execute({
        search: this.searchQuery() || undefined,
        isDeleted: this.statusFilter() === 'deleted',
        pageIndex: this.pageIndex(),
        pageSize: this.pageSize,
      }),
      cancel$: merge(this.cancel$, this.destroy$),
      fallbackErrorMessage: 'Không thể tải danh sách không gian làm việc.',
      onSuccess: (res) => {
        this.workspaces.set(res.items || []);
        this.totalCount.set(res.totalCount);
        this.pageIndex.set(Math.max(1, res.pageIndex));
        this.totalPages.set(Math.max(1, res.totalPages));
      },
    });
  }

  setStatusFilter(filter: WorkspaceStatusFilter): void {
    if (this.statusFilter() === filter) return;
    this.statusFilter.set(filter);
    this.pageIndex.set(1);
    this.loadWorkspaces();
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

  openEditModal(ws: AdminWorkspaceItem): void {
    if (ws.isDeleted) return;
    this.editingWorkspace.set(ws);
  }

  closeEditModal(): void {
    if (this.isSubmitting()) return;
    this.editingWorkspace.set(null);
  }

  submitEdit(request: AdminUpdateWorkspaceRequest): void {
    const target = this.editingWorkspace();
    if (!target || this.isSubmitting()) return;

    this.requests.run({
      loading: this.isSubmitting,
      request$: this.updateWorkspaceUseCase.execute(target.id, request),
      cancel$: this.destroy$,
      fallbackErrorMessage: 'Không thể cập nhật thông tin không gian làm việc.',
      onSuccess: (updated) => {
        this.workspaces.update((list) =>
          list.map((item) => (item.id === updated.id ? updated : item)),
        );
        this.editingWorkspace.set(null);
        this.notifications.success(`Đã cập nhật không gian làm việc "${updated.name}".`);
      },
    });
  }

  openConfirmModal(ws: AdminWorkspaceItem, mode: 'delete' | 'restore'): void {
    this.confirmAction.set({ workspace: ws, mode });
  }

  closeConfirmModal(): void {
    if (this.isSubmitting()) return;
    this.confirmAction.set(null);
  }

  executeConfirmAction(): void {
    const action = this.confirmAction();
    if (!action || this.isSubmitting()) return;

    const { workspace, mode } = action;

    if (mode === 'delete') {
      this.requests.run({
        loading: this.isSubmitting,
        request$: this.deleteWorkspaceUseCase.execute(workspace.id),
        cancel$: this.destroy$,
        fallbackErrorMessage: 'Không thể xóa không gian làm việc.',
        onSuccess: () => {
          this.confirmAction.set(null);
          this.notifications.success(`Đã xóa mềm không gian làm việc "${workspace.name}".`);
          this.reloadAfterItemRemoved();
        },
      });
      return;
    }

    this.requests.run({
      loading: this.isSubmitting,
      request$: this.restoreWorkspaceUseCase.execute(workspace.id),
      cancel$: this.destroy$,
      fallbackErrorMessage: 'Không thể khôi phục không gian làm việc.',
      onSuccess: (restored) => {
        this.confirmAction.set(null);
        const slugChangedNote =
          restored.slug !== workspace.slug ? ` (slug mới: /${restored.slug})` : '';
        this.notifications.success(
          `Đã khôi phục không gian làm việc "${restored.name}"${slugChangedNote}.`,
        );
        this.reloadAfterItemRemoved();
      },
    });
  }

  private reloadAfterItemRemoved(): void {
    if (this.workspaces().length === 1 && this.pageIndex() > 1) {
      this.pageIndex.update((p) => p - 1);
    }
    this.loadWorkspaces();
  }
}
