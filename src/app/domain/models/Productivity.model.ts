import { BoardType } from './project.model';

export type ProductivityLevel = 'NoData' | 'NeedsAttention' | 'Average' | 'Good' | 'Excellent';
export type ProductivityDataSource = 'Live' | 'Snapshot' | 'Mixed';
export interface GetProjectProductivityQuery {
  boardId?: string | null;
  sprintId?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
}
export interface ProductivitySummary {
  evaluatedMemberCount: number;
  totalAssignedTasks: number;
  completedTasks: number;
  overdueUnfinishedTasks: number;
  carryOverTasks: number;
  averageProductivityScore: number | null;
  averageCompletionRate: number | null;
  averageOnTimeRate: number | null;
}
export interface MemberProductivity {
  userId: string;
  username: string;
  email: string;
  avatarUrl?: string | null;
  roleName: string;
  jobTitle?: string | null;

  totalAssignedTasks: number;
  completedTasks: number;
  inProgressTasks: number;
  completedOnTimeTasks: number;
  completedLateTasks: number;
  overdueUnfinishedTasks: number;
  carryOverTasks: number;

  totalAssignedWeight: number;
  completedWeight: number;
  totalStoryPoints: number;
  completedStoryPoints: number;

  completionRate: number;
  onTimeRate: number | null;
  weightedCompletionRate: number;

  productivityScore: number | null;
  level: ProductivityLevel;
}
export interface ProjectProductivityReport {
  projectId: string;
  projectName: string;
  boardId?: string | null;
  boardTitle?: string | null;
  boardType?: BoardType | null;
  sprintId?: string | null;
  sprintName?: string | null;
  fromDate?: string | null;
  toDate?: string | null;
  dataSource: ProductivityDataSource;
  isTeamView: boolean;
  summary: ProductivitySummary;
  members: MemberProductivity[];
}
