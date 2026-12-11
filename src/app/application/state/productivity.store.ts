import { inject, Injectable, signal } from '@angular/core';
import { GetProjectProductivityUseCase } from '../project/get-project-productivity.use-case';
import { StoreRequestRunner } from './store-request.util';
import { Subject } from 'rxjs';
import {
  GetProjectProductivityQuery,
  ProjectProductivityReport,
} from '../../domain/models/Productivity.model';

@Injectable({ providedIn: 'root' })
export class ProductivityStore {
  private readonly getProductivityUseCase = inject(GetProjectProductivityUseCase);
  private readonly requests = inject(StoreRequestRunner);
  private readonly cancel$ = new Subject<void>();

  private readonly reportSignal = signal<ProjectProductivityReport | null>(null);
  private readonly loadingSignal = signal<boolean>(false);
  private readonly errorSignal = signal<string | null>(null);

  readonly report = this.reportSignal.asReadonly();
  readonly isLoading = this.loadingSignal.asReadonly();
  readonly error = this.errorSignal.asReadonly();

  loadReport(projectId: string, query?: GetProjectProductivityQuery): void {
    this.cancel$.next();
    this.errorSignal.set(null);

    this.requests.run({
      loading: this.loadingSignal,
      cancel$: this.cancel$,
      request$: this.getProductivityUseCase.execute(projectId, query),
      fallbackErrorMessage: 'Không thể tải báo cáo năng suất dự án.',
      onSuccess: (report) => {
        this.reportSignal.set(report);
      },
      onError: (message) => {
        this.errorSignal.set(message);
      },
    });
  }

  reset(): void {
    this.cancel$.next();
    this.reportSignal.set(null);
    this.errorSignal.set(null);
    this.loadingSignal.set(false);
  }
}
