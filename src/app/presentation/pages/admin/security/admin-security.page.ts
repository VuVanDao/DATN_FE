import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { GetAdminLoginHistoriesUseCase } from '../../../../application/admin/get-admin-login-histories.use-case';
import { RevokeUserSessionsUseCase } from '../../../../application/admin/revoke-user-sessions.use-case';
import { NotificationService } from '../../../../application/shared/notification.service';
import { AdminLoginHistoryItem } from '../../../../domain/models/admin.model';
import { LayoutService } from '../../../layouts/layout.service';

export type LoginStatusFilter = 'all' | 'success' | 'failed';

@Component({
  selector: 'app-admin-security',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule, MatTooltipModule],
  templateUrl: './admin-security.page.html',
})
export class AdminSecurityPage implements OnInit {
  private readonly getLoginHistoriesUseCase = inject(GetAdminLoginHistoriesUseCase);
  private readonly revokeUserSessionsUseCase = inject(RevokeUserSessionsUseCase);
  private readonly layoutService = inject(LayoutService);
  private readonly notifications = inject(NotificationService);

  readonly logs = signal<AdminLoginHistoryItem[]>([]);
  readonly isLoading = signal<boolean>(false);
  readonly revokingUserId = signal<string | null>(null);

  readonly searchQuery = signal<string>('');
  readonly statusFilter = signal<LoginStatusFilter>('all');
  readonly pageIndex = signal<number>(1);
  readonly pageSize = signal<number>(10);
  readonly totalCount = signal<number>(0);
  readonly totalPages = signal<number>(1);

  private searchTimer: ReturnType<typeof setTimeout> | null = null;

  ngOnInit(): void {
    this.layoutService.setSidebar('admin');
    this.loadLogs();
  }

  loadLogs(): void {
    this.isLoading.set(true);
    const filter = this.statusFilter();
    this.getLoginHistoriesUseCase
      .execute({
        search: this.searchQuery() || undefined,
        isSuccess: filter === 'all' ? undefined : filter === 'success',
        pageIndex: this.pageIndex(),
        pageSize: this.pageSize(),
      })
      .subscribe({
        next: (res) => {
          this.logs.set(res.items || []);
          this.totalCount.set(res.totalCount);
          this.pageIndex.set(Math.max(1, res.pageIndex));
          this.totalPages.set(Math.max(1, res.totalPages));
          this.isLoading.set(false);
        },
        error: () => {
          this.isLoading.set(false);
          this.notifications.error('Không thể tải nhật ký đăng nhập hệ thống.');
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
    if (!log.userId || this.revokingUserId()) return;
    const label = log.username || log.emailAttempted;
    if (!confirm(`Thu hồi toàn bộ phiên đăng nhập đang hoạt động của "${label}"?`)) {
      return;
    }

    this.revokingUserId.set(log.userId);
    this.revokeUserSessionsUseCase.execute(log.userId).subscribe({
      next: (count) => {
        this.revokingUserId.set(null);
        if (count > 0) {
          this.notifications.success(`Đã thu hồi ${count} phiên đăng nhập của "${label}".`);
        } else {
          this.notifications.info(`"${label}" hiện không có phiên đăng nhập nào đang hoạt động.`);
        }
      },
      error: () => {
        this.revokingUserId.set(null);
        this.notifications.error('Không thể thu hồi phiên đăng nhập.');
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
