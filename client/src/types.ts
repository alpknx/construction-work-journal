export interface WorkType {
  id: number;
  name: string;
}

export interface WorkLog {
  id: number;
  date: string;
  workTypeId: number;
  workTypeName: string;
  volume: number;
  unit: string;
  executor: string;
  createdAt: string;
}

export interface WorkLogDto {
  date: string;
  workTypeId: number;
  volume: number;
  unit: string;
  executor: string;
}

export type SortOrder = 'asc' | 'desc';
