import { Observable } from 'rxjs';
import { PagedResult } from '../../shared/models/paged-result.model';
import {
  AdminBoardInspect,
  AdminLoginHistoryItem,
  AdminOverview,
  AdminUpdateUserRequest,
  AdminUpdateWorkspaceRequest,
  AdminWorkspaceDetail,
  AdminWorkspaceItem,
  CreateUserRequest,
  GetAdminLoginHistoriesParams,
  GetAdminWorkspacesParams,
  GetUserManagementParams,
  Role,
  UpdateUserStatusRequest,
  UserManagement,
} from '../models/admin.model';

export abstract class AdminRepository {
  abstract getUsers(params: GetUserManagementParams): Observable<PagedResult<UserManagement>>;
  abstract updateUserStatus(request: UpdateUserStatusRequest): Observable<boolean>;
  // Gán vai trò cho một người dùng
  abstract assignUserRole(userId: string, roleId: string): Observable<boolean>;
  abstract getRoles(): Observable<Role[]>;
  // Tạo mới người dùng (Admin)
  abstract createUser(request: CreateUserRequest): Observable<string>;
  // Cập nhật thông tin người dùng (Admin)
  abstract updateUser(userId: string, request: AdminUpdateUserRequest): Observable<UserManagement>;
  // Xóa mềm người dùng (Admin)
  abstract deleteUser(userId: string): Observable<boolean>;
  // Thu hồi toàn bộ phiên đăng nhập (Refresh Token) của người dùng
  abstract revokeUserSessions(userId: string): Observable<number>;
  // Thống kê tổng quan toàn hệ thống
  abstract getOverview(): Observable<AdminOverview>;
  // Danh sách toàn bộ không gian làm việc (hỗ trợ lọc đang hoạt động / đã xóa mềm)
  abstract getWorkspaces(
    params: GetAdminWorkspacesParams,
  ): Observable<PagedResult<AdminWorkspaceItem>>;
  // Chi tiết một không gian làm việc (Owner, Thành viên, Dự án, Bảng)
  abstract getWorkspaceDetail(workspaceId: string): Observable<AdminWorkspaceDetail>;
  // Kiểm tra chỉ-đọc một Bảng (Columns & Cards)
  abstract inspectBoard(boardId: string): Observable<AdminBoardInspect>;
  // Chỉnh sửa tên và mô tả không gian làm việc
  abstract updateWorkspace(
    workspaceId: string,
    request: AdminUpdateWorkspaceRequest,
  ): Observable<AdminWorkspaceItem>;
  // Chuyển quyền sở hữu không gian làm việc sang thành viên khác
  abstract transferWorkspaceOwner(workspaceId: string, newOwnerId: string): Observable<boolean>;
  // Xóa mềm không gian làm việc
  abstract deleteWorkspace(workspaceId: string): Observable<boolean>;
  // Khôi phục không gian làm việc đã xóa mềm
  abstract restoreWorkspace(workspaceId: string): Observable<AdminWorkspaceItem>;
  // Nhật ký đăng nhập toàn hệ thống
  abstract getLoginHistories(
    params: GetAdminLoginHistoriesParams,
  ): Observable<PagedResult<AdminLoginHistoryItem>>;
}
