import { CommonModule } from '@angular/common';
import {
  Component,
  computed,
  ElementRef,
  inject,
  OnDestroy,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { merge, Subject, takeUntil } from 'rxjs';
import { AdminDeleteWorkspaceUseCase } from '../../../../../application/admin/admin-delete-workspace.use-case';
import { AdminRestoreWorkspaceUseCase } from '../../../../../application/admin/admin-restore-workspace.use-case';
import { AdminUpdateWorkspaceUseCase } from '../../../../../application/admin/admin-update-workspace.use-case';
import { GetAdminBoardInspectUseCase } from '../../../../../application/admin/get-admin-board-inspect.use-case';
import { GetAdminWorkspaceDetailUseCase } from '../../../../../application/admin/get-admin-workspace-detail.use-case';
import { TransferWorkspaceOwnerUseCase } from '../../../../../application/admin/transfer-workspace-owner.use-case';
import { NotificationService } from '../../../../../application/shared/notification.service';
import { StoreRequestRunner } from '../../../../../application/state/store-request.util';
import {
  AdminBoardInspect,
  AdminInspectCard,
  AdminUpdateWorkspaceRequest,
  AdminWorkspaceDetail,
} from '../../../../../domain/models/admin.model';
import { LayoutService } from '../../../../layouts/layout.service';
import { AdminCardInspectModalComponent } from '../components/card-inspect-modal/card-inspect-modal.component';
import { AdminTransferOwnerModalComponent } from '../components/transfer-owner-modal/transfer-owner-modal.component';
import { AdminWorkspaceConfirmModalComponent } from '../components/workspace-confirm-modal/workspace-confirm-modal.component';
import { AdminWorkspaceEditModalComponent } from '../components/workspace-edit-modal/workspace-edit-modal.component';

type DetailTab = 'overview' | 'projects';

interface InspectedCardContext {
  card: AdminInspectCard;
  columnTitle: string;
  boardTitle: string;
}

@Component({
  selector: 'app-admin-workspace-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatIconModule,
    MatTooltipModule,
    AdminWorkspaceEditModalComponent,
    AdminWorkspaceConfirmModalComponent,
    AdminTransferOwnerModalComponent,
    AdminCardInspectModalComponent,
  ],
  templateUrl: './admin-workspace-detail.page.html',
})
export class AdminWorkspaceDetailPage implements OnInit, OnDestroy {
  private readonly route = inject(ActivatedRoute);
  private readonly getWorkspaceDetailUseCase = inject(GetAdminWorkspaceDetailUseCase);
  private readonly getBoardInspectUseCase = inject(GetAdminBoardInspectUseCase);
  private readonly updateWorkspaceUseCase = inject(AdminUpdateWorkspaceUseCase);
  private readonly transferOwnerUseCase = inject(TransferWorkspaceOwnerUseCase);
  private readonly deleteWorkspaceUseCase = inject(AdminDeleteWorkspaceUseCase);
  private readonly restoreWorkspaceUseCase = inject(AdminRestoreWorkspaceUseCase);
  private readonly requests = inject(StoreRequestRunner);
  private readonly notifications = inject(NotificationService);
  private readonly layoutService = inject(LayoutService);

  private readonly detailCancel$ = new Subject<void>();
  private readonly boardCancel$ = new Subject<void>();
  private readonly destroy$ = new Subject<void>();
  private readonly boardInspectorAnchor = viewChild<ElementRef<HTMLElement>>('boardInspectorAnchor');

  readonly workspaceId = signal<string>('');
  readonly workspace = signal<AdminWorkspaceDetail | null>(null);
  readonly isLoading = signal<boolean>(false);
  readonly loadError = signal<string | null>(null);
  readonly isSubmitting = signal<boolean>(false);

  readonly activeTab = signal<DetailTab>('overview');

  // Board Read-Only Inspection state
  readonly selectedBoardId = signal<string | null>(null);
  readonly inspectedBoard = signal<AdminBoardInspect | null>(null);
  readonly isLoadingBoard = signal<boolean>(false);
  readonly inspectedCardContext = signal<InspectedCardContext | null>(null);

  // Governance Modals state
  readonly isEditModalOpen = signal<boolean>(false);
  readonly isTransferModalOpen = signal<boolean>(false);
  readonly confirmMode = signal<'delete' | 'restore' | null>(null);

  // Derived metrics
  readonly totalBoardsCount = computed(() => {
    const ws = this.workspace();
    if (!ws) return 0;
    return ws.projects.reduce((sum, p) => sum + p.boards.length, 0);
  });

  readonly totalCardsCount = computed(() => {
    const ws = this.workspace();
    if (!ws) return 0;
    return ws.projects.reduce(
      (sum, p) => sum + p.boards.reduce((bSum, b) => bSum + b.totalCards, 0),
      0,
    );
  });

  readonly completedCardsCount = computed(() => {
    const ws = this.workspace();
    if (!ws) return 0;
    return ws.projects.reduce(
      (sum, p) => sum + p.boards.reduce((bSum, b) => bSum + b.completedCards, 0),
      0,
    );
  });

  readonly inspectedBoardCardsCount = computed(() => {
    const board = this.inspectedBoard();
    if (!board) return 0;
    return board.columns.reduce((sum, col) => sum + col.cards.length, 0);
  });

  ngOnInit(): void {
    this.layoutService.setSidebar('admin');
    this.route.paramMap.pipe(takeUntil(this.destroy$)).subscribe((params) => {
      const id = params.get('id') ?? '';
      this.workspaceId.set(id);
      this.selectedBoardId.set(null);
      this.inspectedBoard.set(null);
      this.inspectedCardContext.set(null);
      if (id) {
        this.loadDetail();
      }
    });
  }

  ngOnDestroy(): void {
    this.detailCancel$.next();
    this.detailCancel$.complete();
    this.boardCancel$.next();
    this.boardCancel$.complete();
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadDetail(): void {
    const id = this.workspaceId();
    if (!id) return;

    this.detailCancel$.next();
    this.loadError.set(null);
    this.requests.run({
      loading: this.isLoading,
      request$: this.getWorkspaceDetailUseCase.execute(id),
      cancel$: merge(this.detailCancel$, this.destroy$),
      fallbackErrorMessage: 'Không thể tải chi tiết không gian làm việc.',
      onSuccess: (detail) => {
        this.workspace.set(detail);
      },
      onError: (msg) => {
        this.loadError.set(msg);
      },
    });
  }

  setTab(tab: DetailTab): void {
    this.activeTab.set(tab);
  }

  inspectBoard(boardId: string): void {
    this.selectedBoardId.set(boardId);
    this.inspectedCardContext.set(null);
    this.boardCancel$.next();
    this.scrollToBoardInspector();

    this.requests.run({
      loading: this.isLoadingBoard,
      request$: this.getBoardInspectUseCase.execute(boardId),
      cancel$: merge(this.boardCancel$, this.destroy$),
      fallbackErrorMessage: 'Không thể tải nội dung bảng công việc.',
      onSuccess: (board) => {
        this.inspectedBoard.set(board);
      },
    });
  }

  private scrollToBoardInspector(): void {
    setTimeout(() => {
      this.boardInspectorAnchor()?.nativeElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 0);
  }

  closeBoardInspector(): void {
    this.boardCancel$.next();
    this.selectedBoardId.set(null);
    this.inspectedBoard.set(null);
    this.inspectedCardContext.set(null);
  }

  openCardInspect(card: AdminInspectCard, columnTitle: string): void {
    const board = this.inspectedBoard();
    if (!board) return;
    this.inspectedCardContext.set({
      card,
      columnTitle,
      boardTitle: board.title,
    });
  }

  closeCardInspect(): void {
    this.inspectedCardContext.set(null);
  }

  // ===== Governance Actions =====

  openEditModal(): void {
    const ws = this.workspace();
    if (!ws || ws.isDeleted) return;
    this.isEditModalOpen.set(true);
  }

  closeEditModal(): void {
    if (this.isSubmitting()) return;
    this.isEditModalOpen.set(false);
  }

  submitEdit(request: AdminUpdateWorkspaceRequest): void {
    const ws = this.workspace();
    if (!ws || this.isSubmitting()) return;

    this.requests.run({
      loading: this.isSubmitting,
      request$: this.updateWorkspaceUseCase.execute(ws.id, request),
      cancel$: this.destroy$,
      fallbackErrorMessage: 'Không thể cập nhật thông tin không gian làm việc.',
      onSuccess: (updated) => {
        this.isEditModalOpen.set(false);
        this.notifications.success(`Đã cập nhật không gian làm việc "${updated.name}".`);
        this.loadDetail();
      },
    });
  }

  openTransferModal(): void {
    const ws = this.workspace();
    if (!ws || ws.isDeleted) return;
    this.isTransferModalOpen.set(true);
  }

  closeTransferModal(): void {
    if (this.isSubmitting()) return;
    this.isTransferModalOpen.set(false);
  }

  submitTransferOwner(newOwnerId: string): void {
    const ws = this.workspace();
    if (!ws || this.isSubmitting()) return;

    const chosen = ws.members.find((m) => m.userId === newOwnerId);
    this.requests.run({
      loading: this.isSubmitting,
      request$: this.transferOwnerUseCase.execute(ws.id, newOwnerId),
      cancel$: this.destroy$,
      fallbackErrorMessage: 'Không thể chuyển quyền sở hữu không gian làm việc.',
      onSuccess: () => {
        this.isTransferModalOpen.set(false);
        const label = chosen ? chosen.username : 'thành viên mới';
        this.notifications.success(`Đã chuyển quyền sở hữu Workspace cho "${label}".`);
        this.loadDetail();
      },
    });
  }

  openConfirmModal(mode: 'delete' | 'restore'): void {
    this.confirmMode.set(mode);
  }

  closeConfirmModal(): void {
    if (this.isSubmitting()) return;
    this.confirmMode.set(null);
  }

  executeConfirmAction(): void {
    const ws = this.workspace();
    const mode = this.confirmMode();
    if (!ws || !mode || this.isSubmitting()) return;

    if (mode === 'delete') {
      this.requests.run({
        loading: this.isSubmitting,
        request$: this.deleteWorkspaceUseCase.execute(ws.id),
        cancel$: this.destroy$,
        fallbackErrorMessage: 'Không thể xóa không gian làm việc.',
        onSuccess: () => {
          this.confirmMode.set(null);
          this.closeBoardInspector();
          this.notifications.success(`Đã xóa mềm không gian làm việc "${ws.name}".`);
          this.loadDetail();
        },
      });
      return;
    }

    this.requests.run({
      loading: this.isSubmitting,
      request$: this.restoreWorkspaceUseCase.execute(ws.id),
      cancel$: this.destroy$,
      fallbackErrorMessage: 'Không thể khôi phục không gian làm việc.',
      onSuccess: (restored) => {
        this.confirmMode.set(null);
        this.closeBoardInspector();
        const slugChangedNote =
          restored.slug !== ws.slug ? ` (slug mới: /${restored.slug})` : '';
        this.notifications.success(
          `Đã khôi phục không gian làm việc "${restored.name}"${slugChangedNote}.`,
        );
        this.loadDetail();
      },
    });
  }

  // ===== UI Helpers =====

  getCompletionPercent(completed: number, total: number): number {
    if (total <= 0) return 0;
    return Math.round((completed / total) * 100);
  }

  getPriorityDotClass(priority: string): string {
    switch (priority.toLowerCase()) {
      case 'urgent':
        return 'bg-rose-500';
      case 'high':
        return 'bg-orange-500';
      case 'medium':
        return 'bg-amber-500';
      default:
        return 'bg-slate-400';
    }
  }

  getPriorityBadgeClass(priority: string): string {
    switch (priority.toLowerCase()) {
      case 'urgent':
        return 'bg-rose-500/10 text-rose-600 dark:text-rose-400';
      case 'high':
        return 'bg-orange-500/10 text-orange-600 dark:text-orange-400';
      case 'medium':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400';
      default:
        return 'bg-slate-500/10 text-slate-600 dark:text-slate-400';
    }
  }

  getTypeBadgeClass(type: string): string {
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
