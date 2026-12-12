import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { merge, Subject } from 'rxjs';
import { GetAdminLoginHistoriesUseCase } from '../../../../application/admin/get-admin-login-histories.use-case';
import { RevokeUserSessionsUseCase } from '../../../../application/admin/revoke-user-sessions.use-case';
import { NotificationService } from '../../../../application/shared/notification.service';
import { StoreRequestRunner } from '../../../../application/state/store-request.util';
import { AdminLoginHistoryItem } from '../../../../domain/models/admin.model';
import { LayoutService } from '../../../layouts/layout.service';

export type LoginStatusFilter = 'all' | 'success' | 'failed';

@Component({
  selector: 'app-admin-security',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatTooltipModule],
  templateUrl: './admin-security.page.html',
})
export class AdminSecurityPage implements OnInit, OnDestroy {
  private readonly getLoginHistoriesUseCase = inject(GetAdminLoginHistoriesUseCase);
  private readonly revokeUserSessionsUseCase = inject(RevokeUserSessionsUseCase);
  private readonly requests = inject(StoreRequestRunner);
  private readonly layoutService = inject(LayoutService);
  private readonly notifications = inject(NotificationService);

  private readonly cancel$ = new Subject<void>();
  private readonly destroy$ = new Subject<void>();
  private searchTimer: ReturnType<typeof setTimeout> | null = null;

  readonly logs = signal<AdminLoginHistoryItem[]>([]);
  readonly isLoading = signal<boolean>(false);
  private readonly isRevokingSignal = signal<boolean>(false);
  readonly revokingUserId = signal<string | null>(null);

  readonly searchQuery = signal<string>('');
  readonly statusFilter = signal<LoginStatusFilter>('all');
  readonly pageIndex = signal<number>(1);
  readonly pageSize = 15;
  readonly totalCount = signal<number>(0);
  readonly totalPages = signal<number>(1);

  ngOnInit(): void {
    this.layoutService.setSidebar('admin');
    this.loadLogs();
  }

  ngOnDestroy(): void {
    if (this.searchTimer) clearTimeout(this.searchTimer);
    this.cancel$.next();
    this.cancel$.complete();
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadLogs(): void {
    this.cancel$.next();
    const filter = this.statusFilter();
    this.requests.run({
      loading: this.isLoading,
      request$: this.getLoginHistoriesUseCase.execute({
        search: this.searchQuery() || undefined,
        isSuccess: filter === 'all' ? undefined : filter === 'success',
        pageIndex: this.pageIndex(),
        pageSize: this.pageSize,
      }),
      cancel$: merge(this.cancel$, this.destroy$),
      fallbackErrorMessage: 'Không thể tải nhật ký đăng nhập hệ thống.',
      onSuccess: (res) => {
        this.logs.set(res.items || []);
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
      this.loadLogs();
    }, 300);
  }

  setStatusFilter(status: LoginStatusFilter): void {
    if (this.statusFilter() === status) return;
    this.statusFilter.set(status);
    this.pageIndex.set(1);
    this.loadLogs();
  }

  goToPage(page: number): void {
    if (page < 1 || page > this.totalPages() || page === this.pageIndex()) return;
    this.pageIndex.set(page);
    this.loadLogs();
  }

  revokeSessions(log: AdminLoginHistoryItem): void {
    if (!log.userId || this.isRevokingSignal()) return;
    const label = log.username || log.emailAttempted;
    if (!confirm(`Thu hồi toàn bộ phiên đăng nhập đang hoạt động của "${label}"?`)) {
      return;
    }

    this.revokingUserId.set(log.userId);
    this.requests.run({
      loading: this.isRevokingSignal,
      request$: this.revokeUserSessionsUseCase.execute(log.userId),
      cancel$: this.destroy$,
      fallbackErrorMessage: 'Không thể thu hồi phiên đăng nhập.',
      onSuccess: (count) => {
        this.revokingUserId.set(null);
        if (count > 0) {
          this.notifications.success(`Đã thu hồi ${count} phiên đăng nhập của "${label}".`);
        } else {
          this.notifications.info(`"${label}" hiện không có phiên đăng nhập nào đang hoạt động.`);
        }
      },
      onError: () => {
        this.revokingUserId.set(null);
      },
    });
  }

  formatDevice(userAgent?: string | null): string {
    if (!userAgent) return 'Không rõ thiết bị';
    const browser = userAgent.includes('Edg/')
      ? 'Edge'
      : userAgent.includes('Firefox/')
        ? 'Firefox'
        : userAgent.includes('Chrome/')
          ? 'Chrome'
          : userAgent.includes('Safari/')
            ? 'Safari'
            : 'Trình duyệt khác';

    const os = userAgent.includes('Windows')
      ? 'Windows'
      : userAgent.includes('iPhone')
        ? 'iOS'
        : userAgent.includes('Mac OS X')
          ? 'macOS'
          : userAgent.includes('Linux')
            ? 'Linux'
            : 'Khác';

    return `${browser} • ${os}`;
  }
}
