// src/lib/types.ts
export type Priority = 'Low' | 'Medium' | 'High';
export type Status = 'Pending' | 'In Progress' | 'Completed';

export interface Task {
  id: string;
  title: string;
  description?: string | null;
  priority: Priority;
  due_date: string; // ISO
  status: Status;
  user_id: string;
  created_at: string;
  updated_at?: string;
}