import { ProductivityDataSource, ProductivityLevel } from '../../domain/models/Productivity.model';

export const getLevelLabel = (level: ProductivityLevel): string => {
  switch (level) {
    case 'Excellent':
      return 'Xuất sắc';
    case 'Good':
      return 'Tốt';
    case 'Average':
      return 'Ổn định';
    case 'NeedsAttention':
      return 'Cần hỗ trợ';
    default:
      return 'Chưa có dữ liệu';
  }
};
export const getLevelBadgeClass = (level: ProductivityLevel): string => {
  switch (level) {
    case 'Excellent':
      return 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300';
    case 'Good':
      return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300';
    case 'Average':
      return 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300';
    case 'NeedsAttention':
      return 'bg-rose-100 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300';
    default:
      return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400';
  }
};
export const getDataSourceLabel = (source: ProductivityDataSource): string => {
  switch (source) {
    case 'Snapshot':
      return 'Dữ liệu chốt sổ Sprint';
    case 'Mixed':
      return 'Kết hợp (Trực tiếp & Chốt sổ)';
    default:
      return 'Dữ liệu trực tiếp';
  }
};

export const getSprintStatusLabel = (status: string): string => {
  if (status === 'Active') return 'Đang chạy';
  if (status === 'Closed') return 'Đã đóng';
  return 'Sắp tới';
};
