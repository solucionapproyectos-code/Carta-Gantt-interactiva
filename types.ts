export enum TaskStatus {
  PENDING = 'Pendiente',
  IN_PROGRESS = 'En Curso',
  COMPLETED = 'Finalizado',
}

export type TaskAlertStatus = 'overdue' | 'atrisk' | 'ontrack' | 'completed' | 'pending';

export interface Task {
  id: string;
  name: string;
  responsible: string;
  startDate: Date | null;
  endDate: Date | null;
  duration: number | null;
  status: TaskStatus;
  progress: number;
  progressMode: 'automatic' | 'manual';
  observations?: string;
}

export interface Stage {
  id: string;
  name: string;
  tasks: Task[];
}

export interface Filters {
  status: TaskStatus | 'all';
  stage: string | 'all';
  dateRange: {
    start: Date | null;
    end: Date | null;
  };
}