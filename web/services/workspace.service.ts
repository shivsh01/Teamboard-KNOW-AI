import api from '@/lib/api';
import { Workspace, ApiResponse } from '@/types';

export async function getWorkspaces() {
  const { data } = await api.get<ApiResponse<{ workspaces: Workspace[] }>>('/workspaces');
  return data.data.workspaces;
}

export async function getWorkspace(workspaceId: string) {
  const { data } = await api.get<ApiResponse<{ workspace: Workspace }>>(`/workspaces/${workspaceId}`);
  return data.data.workspace;
}

export async function createWorkspace(name: string) {
  const { data } = await api.post<ApiResponse<{ workspace: Workspace }>>('/workspaces', { name });
  return data.data.workspace;
}

export async function deleteWorkspace(workspaceId: string) {
  await api.delete(`/workspaces/${workspaceId}`);
}
