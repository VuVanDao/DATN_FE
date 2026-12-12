import {
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  OnChanges,
  OnDestroy,
  signal,
  SimpleChanges,
} from '@angular/core';
import { Board } from '../../../../../../domain/models/project.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { SprintSummary } from '../../../../../../domain/models/sprint.model';
import { GetProjectProductivityQuery } from '../../../../../../domain/models/Productivity.model';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { GetProjectSprintsUseCase } from '../../../../../../application/sprint/get-project-sprints.use-case';
import {
  getDataSourceLabel,
  getLevelBadgeClass,
  getLevelLabel,
  getSprintStatusLabel,
} from '../../../../../../shared/utils/productivity-report-helper';
import { ProductivityStore } from '../../../../../../application/state/productivity.store';

@Component({
  selector: 'app-project-productivity',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  templateUrl: './project-productivity.component.html',
})
export class ProjectProductivityComponent implements OnDestroy, OnChanges {
  readonly projectId = input.required<string>();
  readonly boards = input<Board[]>([]);

  readonly ProjectProductivityStore = inject(ProductivityStore);
  private readonly getProjectSprintsUseCase = inject(GetProjectSprintsUseCase);
  private readonly destroyRef = inject(DestroyRef);

  readonly selectedBoardId = signal<string>('');
  readonly selectedSprintId = signal<string>('');
  readonly fromDateInput = signal<string>(this.toDateInputValue(this.daysAgo(30)));
  readonly toDateInput = signal<string>(this.toDateInputValue(new Date()));

  readonly sprints = signal<SprintSummary[]>([]);
  readonly loadingSprints = signal<boolean>(false);

  readonly report = this.ProjectProductivityStore.report;
  readonly isLoading = this.ProjectProductivityStore.isLoading;
  readonly error = this.ProjectProductivityStore.error;

  readonly selectedBoard = computed(() => {
    const id = this.selectedBoardId();
    if (!id) return null;
    return this.boards().find((b) => b.id === id) ?? null;
  });
  readonly isSelectedBoardScrum = computed(
    () => this.selectedBoard()?.type?.toLowerCase() === 'scrum',
  );
  readonly isSelectedBoardKanban = computed(
    () => this.selectedBoard()?.type?.toLowerCase() === 'kanban',
  );

  // Chỉ hiển thị cột Trượt Sprint / StoryPoints khi không phải đang lọc riêng 1 bảng Kanban
  readonly showScrumColumns = computed(() => !this.isSelectedBoardKanban());

  // Ẩn bộ lọc ngày khi người dùng đã chọn 1 Sprint cụ thể
  readonly showDateFilters = computed(() => !this.selectedSprintId());

  readonly dateRangeError = computed<string | null>(() => {
    if (!this.showDateFilters()) return null;
    const from = this.fromDateInput();
    const to = this.toDateInput();
    if (from && to && from > to) {
      return 'Ngày bắt đầu phải nhỏ hơn hoặc bằng ngày kết thúc.';
    }
    return null;
  });
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['projectId'] && this.projectId()) {
      this.selectedBoardId.set('');
      this.selectedSprintId.set('');
      this.sprints.set([]);
      this.fetchReport();
    }
  }
  ngOnDestroy(): void {
    this.ProjectProductivityStore.reset();
  }
  onBoardChange(boardId: string): void {
    this.selectedBoardId.set(boardId);
    this.selectedSprintId.set('');
    this.sprints.set([]);

    const board = this.boards().find((b) => b.id === boardId);
    if (board && board.type.toLowerCase() === 'scrum') {
      this.loadBoardSprints(board.id);
    }

    this.fetchReport();
  }

  onSprintChange(sprintId: string): void {
    this.selectedSprintId.set(sprintId);
    this.fetchReport();
  }

  onDateInputChange(): void {
    if (this.fromDateInput() && this.toDateInput() && this.fromDateInput() <= this.toDateInput()) {
      this.fetchReport();
    }
  }

  fetchReport(): void {
    const pid = this.projectId();
    if (!pid) return;

    const query: GetProjectProductivityQuery = {};

    if (this.selectedBoardId()) {
      query.boardId = this.selectedBoardId();
    }

    if (this.selectedSprintId()) {
      query.sprintId = this.selectedSprintId();
    } else {
      if (this.fromDateInput()) {
        query.fromDate = new Date(`${this.fromDateInput()}T00:00:00`).toISOString();
      }
      if (this.toDateInput()) {
        query.toDate = new Date(`${this.toDateInput()}T23:59:59.999`).toISOString();
      }
    }

    this.ProjectProductivityStore.loadReport(pid, query);
  }
  getInitial(name: string): string {
    return (name?.trim()?.[0] || '?').toUpperCase();
  }
  private loadBoardSprints(boardId: string): void {
    this.loadingSprints.set(true);
    this.getProjectSprintsUseCase
      .execute(this.projectId(), boardId, true)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (list) => {
          // Ưu tiên Sprint đang chạy lên đầu, sau đó tới Sprint đã đóng mới nhất
          const sorted = [...list]
            .filter((s) => s.status !== 'Future')
            .sort((a, b) => {
              if (a.status === 'Active' && b.status !== 'Active') return -1;
              if (b.status === 'Active' && a.status !== 'Active') return 1;
              return new Date(b.endDate).getTime() - new Date(a.endDate).getTime();
            });
          this.sprints.set(sorted);
          this.loadingSprints.set(false);
        },
        error: () => {
          this.sprints.set([]);
          this.loadingSprints.set(false);
        },
      });
  }
  private daysAgo(days: number): Date {
    const d = new Date();
    d.setDate(d.getDate() - days);
    return d;
  }
  private toDateInputValue(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  formatDisplayDate(value: string): string {
    if (!value) return 'Chọn ngày';
    const [year, month, day] = value.split('-');
    return `${day}/${month}/${year}`;
  }
  getDataSourceLabel(source: string): string {
    return getDataSourceLabel(source as any);
  }
  getSprintStatusLabel(source: string): string {
    return getSprintStatusLabel(source);
  }
  getLevelBadgeClass(source: string): string {
    return getLevelBadgeClass(source as any);
  }
  getLevelLabel(source: string): string {
    return getLevelLabel(source as any);
  }
}
