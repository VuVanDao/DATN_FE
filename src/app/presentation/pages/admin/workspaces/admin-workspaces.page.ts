import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { merge, Subject } from 'rxjs';
import { GetAdminWorkspacesUseCase } from '../../../../application/admin/get-admin-workspaces.use-case';
import { StoreRequestRunner } from '../../../../application/state/store-request.util';
import { AdminWorkspaceItem } from '../../../../domain/models/admin.model';
import { LayoutService } from '../../../layouts/layout.service';

@Component({
  selector: 'app-admin-workspaces',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './admin-workspaces.page.html',
})
export class AdminWorkspacesPage implements OnInit, OnDestroy {
  private readonly getWorkspacesUseCase = inject(GetAdminWorkspacesUseCase);
  private readonly requests = inject(StoreRequestRunner);
  private readonly layoutService = inject(LayoutService);

  private readonly cancel$ = new Subject<void>();
  private readonly destroy$ = new Subject<void>();
  private searchTimer: ReturnType<typeof setTimeout> | null = null;

  readonly workspaces = signal<AdminWorkspaceItem[]>([]);
  readonly isLoading = signal<boolean>(false);
  readonly searchQuery = signal<string>('');
  readonly pageIndex = signal<number>(1);
  readonly pageSize = 10;
  readonly totalCount = signal<number>(0);
  readonly totalPages = signal<number>(1);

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
