import { Types } from 'mongoose';
import { Workspace } from './workspace.model';
import { WorkspaceMember, MemberRole } from '../members/member.model';
import { Task } from '../tasks/task.model';
import { CreateWorkspaceInput } from './workspace.validation';

type WorkspaceWithRole = {
  _id: Types.ObjectId;
  name: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  role?: MemberRole;
};

export async function createWorkspace(userId: string, data: CreateWorkspaceInput) {
  const workspace = await Workspace.create({ name: data.name, createdBy: userId });

  await WorkspaceMember.create({
    workspaceId: workspace._id,
    userId,
    role: 'OWNER',
  });

  return workspace;
}

export async function getUserWorkspaces(userId: string): Promise<WorkspaceWithRole[]> {
  const memberships = await WorkspaceMember.find({ userId }).lean();
  const workspaceIds = memberships.map((m) => m.workspaceId);
  const workspaces = await Workspace.find({ _id: { $in: workspaceIds } }).lean();

  return workspaces.map((w) => ({
    ...w,
    role: memberships.find((m) => m.workspaceId.toString() === w._id.toString())?.role,
  }));
}

export async function getWorkspaceById(workspaceId: string) {
  return Workspace.findById(workspaceId).lean();
}

export async function deleteWorkspace(workspaceId: string) {
  await Workspace.findByIdAndDelete(workspaceId);
  await WorkspaceMember.deleteMany({ workspaceId });
  await Task.deleteMany({ workspaceId });
}
