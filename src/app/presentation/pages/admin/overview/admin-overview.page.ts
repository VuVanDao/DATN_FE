import { CommonModule } from '@angular/common';
import { Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { merge, Subject } from 'rxjs';
import { GetAdminOverviewUseCase } from '../../../../application/admin/get-admin-overview.use-case';
import { StoreRequestRunner } from '../../../../application/state/store-request.util';
import { AdminOverview } from '../../../../domain/models/admin.model';
import { LayoutService } from '../../../layouts/layout.service';

@Component({
  selector: 'app-admin-overview',
  standalone: true,
  imports: [CommonModule, MatIconModule, RouterLink],
  templateUrl: './admin-overview.page.html',
})
export class AdminOverviewPage implements OnInit, OnDestroy {
  private readonly getOverviewUseCase = inject(GetAdminOverviewUseCase);
  private readonly requests = inject(StoreRequestRunner);
  private readonly layoutService = inject(LayoutService);

  private readonly cancel$ = new Subject<void>();
  private readonly destroy$ = new Subject<void>();

  readonly overview = signal<AdminOverview | null>(null);
  readonly isLoading = signal<boolean>(false);

  ngOnInit(): void {
    this.layoutService.setSidebar('admin');
    this.loadOverview();
  }

  ngOnDestroy(): void {
    this.cancel$.next();
    this.cancel$.complete();
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadOverview(): void {
    this.cancel$.next();
    this.requests.run({
      loading: this.isLoading,
      request$: this.getOverviewUseCase.execute(),
      cancel$: merge(this.cancel$, this.destroy$),
      fallbackErrorMessage: 'Không thể tải thống kê tổng quan hệ thống.',
      onSuccess: (data) => this.overview.set(data),
    });
  }

  completionPercent(): number {
    const data = this.overview();
    if (!data || data.totalCards === 0) return 0;
    return Math.round((data.completedCards / data.totalCards) * 100);
  }
}
