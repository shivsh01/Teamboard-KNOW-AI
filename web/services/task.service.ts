import api from '@/lib/api';
import { Task, ApiResponse } from '@/types';
import type { TaskFilters, CreateTaskInput, UpdateTaskInput } from '@teamboard/shared';

export type { TaskFilters };
export type CreateTaskPayload = CreateTaskInput;
export type UpdateTaskPayload = UpdateTaskInput;

export async function getTasks(workspaceId: string, filters: TaskFilters = {}) {
  const params = new URLSearchParams();
  if (filters.status) params.set('status', filters.status);
  if (filters.assigneeId) params.set('assigneeId', filters.assigneeId);

  const { data } = await api.get<ApiResponse<{ tasks: Task[] }>>(
    `/workspaces/${workspaceId}/tasks?${params.toString()}`
  );
  return data.data.tasks;
}

export async function createTask(workspaceId: string, payload: CreateTaskPayload) {
  const { data } = await api.post<ApiResponse<{ task: Task }>>(
    `/workspaces/${workspaceId}/tasks`,
    payload
  );
  return data.data.task;
}

export async function updateTask(workspaceId: string, taskId: string, payload: UpdateTaskPayload) {
  const { data } = await api.patch<ApiResponse<{ task: Task }>>(
    `/workspaces/${workspaceId}/tasks/${taskId}`,
    payload
  );
  return data.data.task;
}

export async function deleteTask(workspaceId: string, taskId: string) {
  await api.delete(`/workspaces/${workspaceId}/tasks/${taskId}`);
}
