import api from '@/lib/api';
import { WorkspaceMember, ApiResponse, MemberRole } from '@/types';

export async function getMembers(workspaceId: string) {
  const { data } = await api.get<ApiResponse<{ members: WorkspaceMember[] }>>(
    `/workspaces/${workspaceId}/members`
  );
  return data.data.members;
}

export async function inviteMember(workspaceId: string, email: string, role: MemberRole) {
  const { data } = await api.post<ApiResponse<{ member: WorkspaceMember }>>(
    `/workspaces/${workspaceId}/members/invite`,
    { email, role }
  );
  return data.data.member;
}

export async function updateMemberRole(workspaceId: string, memberId: string, role: MemberRole) {
  const { data } = await api.patch<ApiResponse<{ member: WorkspaceMember }>>(
    `/workspaces/${workspaceId}/members/${memberId}`,
    { role }
  );
  return data.data.member;
}

export async function removeMember(workspaceId: string, memberId: string) {
  await api.delete(`/workspaces/${workspaceId}/members/${memberId}`);
}
