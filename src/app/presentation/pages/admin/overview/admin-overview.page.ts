import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { GetAdminOverviewUseCase } from '../../../../application/admin/get-admin-overview.use-case';
import { NotificationService } from '../../../../application/shared/notification.service';
import { AdminOverview } from '../../../../domain/models/admin.model';
import { LayoutService } from '../../../layouts/layout.service';

@Component({
  selector: 'app-admin-overview',
  standalone: true,
  imports: [CommonModule, MatIconModule, RouterLink],
  templateUrl: './admin-overview.page.html',
})
export class AdminOverviewPage implements OnInit {
  private readonly getOverviewUseCase = inject(GetAdminOverviewUseCase);
  private readonly layoutService = inject(LayoutService);
  private readonly notifications = inject(NotificationService);

  readonly overview = signal<AdminOverview | null>(null);
  readonly isLoading = signal<boolean>(false);

  ngOnInit(): void {
    this.layoutService.setSidebar('admin');
    this.loadOverview();
  }

  loadOverview(): void {
    this.isLoading.set(true);
    this.getOverviewUseCase.execute().subscribe({
      next: (data) => {
        this.overview.set(data);
        this.isLoading.set(false);
      },
      error: () => {
        this.isLoading.set(false);
        this.notifications.error('Không thể tải thống kê tổng quan hệ thống.');
      },
    });
  }

  completionPercent(): number {
    const data = this.overview();
    if (!data || data.totalCards === 0) return 0;
    return Math.round((data.completedCards / data.totalCards) * 100);
  }
}
