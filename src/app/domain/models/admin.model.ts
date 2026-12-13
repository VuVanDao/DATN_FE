import { User } from './user.model';

export interface UserManagement extends User {
  isDeleted: boolean;
}
export interface GetUserManagementParams {
  search?: string; // Từ khóa tìm kiếm (email hoặc username)
  isActive?: boolean; // Lọc theo trạng thái tài khoản: true (hoạt động), false (bị khóa), undefined (tất cả)
  pageIndex?: number; // Trang cần lấy
  pageSize?: number; // Kích thước trang
}
export interface UpdateUserStatusRequest {
  userId: string;
  isActive: boolean;
  reason?: string;
}
export interface Role {
  id: string;
  name: string;
  description?: string;
  scope: string;
  isSystemRole: boolean;
}
export interface CreateUserRequest {
  email: string;
  username: string;
  password: string;
  bio?: string;
}
export interface AdminUpdateUserRequest {
  username: string;
  bio?: string;
}

export interface AdminLoginHistoryItem {
  id: string;
  userId?: string | null;
  username?: string | null;
  emailAttempted: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  isSuccess: boolean;
  failureReason?: string | null;
  createdAt: string;
}

export interface GetAdminLoginHistoriesParams {
  search?: string;
  isSuccess?: boolean;
  pageIndex?: number;
  pageSize?: number;
}

export interface AdminWorkspaceItem {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  ownerId: string;
  ownerUsername: string;
  ownerEmail: string;
  ownerIsActive: boolean;
  membersCount: number;
  projectsCount: number;
  isDeleted: boolean;
  deletedAt?: string | null;
  createdAt: string;
}

export interface GetAdminWorkspacesParams {
  search?: string;
  isDeleted?: boolean;
  pageIndex?: number;
  pageSize?: number;
}

export interface AdminWorkspaceMemberItem {
  userId: string;
  username: string;
  email: string;
  roleName: string;
  isActive: boolean;
  isDeleted: boolean;
  joinAt: string;
}

export interface AdminBoardSummary {
  id: string;
  title: string;
  slug: string;
  type: string;
  columnsCount: number;
  totalCards: number;
  completedCards: number;
  sprintsCount: number;
  createdAt: string;
}

export interface AdminProjectSummary {
  id: string;
  name: string;
  projectKey: string;
  description?: string | null;
  membersCount: number;
  sprintsCount: number;
  createdAt: string;
  boards: AdminBoardSummary[];
}

export interface AdminWorkspaceDetail {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  ownerId: string;
  ownerUsername: string;
  ownerEmail: string;
  ownerIsActive: boolean;
  isDeleted: boolean;
  deletedAt?: string | null;
  createdAt: string;
  updatedAt: string;
  members: AdminWorkspaceMemberItem[];
  projects: AdminProjectSummary[];
}

export interface AdminInspectCard {
  id: string;
  title: string;
  description?: string | null;
  position: number;
  type: string;
  priority: string;
  storyPoints?: number | null;
  startDate?: string | null;
  dueDate?: string | null;
  isCompleted: boolean;
  completedAt?: string | null;
  assigneeName?: string | null;
  reporterName: string;
  sprintName?: string | null;
  commentsCount: number;
  createdAt: string;
}

export interface AdminInspectColumn {
  id: string;
  title: string;
  position: number;
  isDoneColumn: boolean;
  cards: AdminInspectCard[];
}

export interface AdminBoardInspect {
  id: string;
  title: string;
  slug: string;
  type: string;
  projectId: string;
  projectName: string;
  projectKey: string;
  workspaceId: string;
  workspaceName: string;
  isDeleted: boolean;
  columns: AdminInspectColumn[];
}

export interface AdminUpdateWorkspaceRequest {
  name: string;
  description?: string | null;
}

export interface AdminOverview {
  totalUsers: number;
  activeUsers: number;
  lockedUsers: number;
  totalWorkspaces: number;
  totalProjects: number;
  totalBoards: number;
  totalCards: number;
  completedCards: number;
  activeSprints: number;
  totalLoginsLast7Days: number;
  failedLoginsLast7Days: number;
  activeSessionsCount: number;
  recentUsers: UserManagement[];
  recentFailedLogins: AdminLoginHistoryItem[];
}
