import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatRelativeDate(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) return '刚刚';
  if (diffMins < 60) return `${diffMins}分钟前`;
  if (diffHours < 24) return `${diffHours}小时前`;
  if (diffDays < 7) return `${diffDays}天前`;
  
  return formatDate(d);
}

export const taskStatusColors: Record<string, string> = {
  Todo: 'bg-slate-500',
  InProgress: 'bg-blue-500',
  Review: 'bg-yellow-500',
  Done: 'bg-green-500',
  Blocked: 'bg-red-500',
};

export const taskStatusLabels: Record<string, string> = {
  Todo: '待办',
  InProgress: '进行中',
  Review: '审查中',
  Done: '已完成',
  Blocked: '已阻塞',
};

export const taskPriorityColors: Record<string, string> = {
  Low: 'text-slate-500',
  Medium: 'text-blue-500',
  High: 'text-orange-500',
  Critical: 'text-red-500',
};

export const taskPriorityLabels: Record<string, string> = {
  Low: '低',
  Medium: '中',
  High: '高',
  Critical: '紧急',
};
