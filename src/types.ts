export type Priority = 'Low' | 'Medium' | 'High';
export type Difficulty = 'Easy' | 'Medium' | 'Hard';
export type ColumnId = 'backlog' | 'todo' | 'in-progress' | 'done';

export interface Task {
  id: string;
  title: string;
  description: string;
  createdAt: string; // ISO String
  priority: Priority;
  difficulty: Difficulty;
  estimate: string; // e.g., "2h", "1d"
  notes?: string;
  status: ColumnId;
}

export interface Column {
  id: ColumnId;
  title: string;
}
