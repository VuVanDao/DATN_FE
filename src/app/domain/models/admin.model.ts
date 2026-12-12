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
  membersCount: number;
  projectsCount: number;
  createdAt: string;
}

export interface GetAdminWorkspacesParams {
  search?: string;
  pageIndex?: number;
  pageSize?: number;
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
