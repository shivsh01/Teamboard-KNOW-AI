export type MemberRole = 'OWNER' | 'MEMBER' | 'VIEWER';
export type TaskStatus = 'todo' | 'in_progress' | 'done';

export interface UserDTO {
  _id: string;
  email: string;
  createdAt?: string;
}

export interface WorkspaceDTO {
  _id: string;
  name: string;
  createdBy: string;
  role?: MemberRole;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceMemberDTO {
  _id: string;
  workspaceId: string;
  userId: UserDTO;
  role: MemberRole;
}

export interface TaskDTO {
  _id: string;
  workspaceId: string;
  title: string;
  description?: string;
  status: TaskStatus;
  assigneeIds: UserDTO[];
  createdBy: UserDTO;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}
