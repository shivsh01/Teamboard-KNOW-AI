import { Task } from './task.model';
import { WorkspaceMember } from '../members/member.model';
import { CreateTaskInput, UpdateTaskInput, TaskFilters } from './task.validation';

export async function getWorkspaceTasks(workspaceId: string, filters: TaskFilters) {
  const query: Record<string, unknown> = { workspaceId };

  if (filters.status) query['status'] = filters.status;
  if (filters.assigneeId) query['assigneeIds'] = filters.assigneeId;

  return Task.find(query)
    .populate('assigneeIds', 'email')
    .populate('createdBy', 'email')
    .sort({ createdAt: -1 })
    .lean();
}

export async function createTask(workspaceId: string, userId: string, data: CreateTaskInput) {
  if (data.assigneeIds && data.assigneeIds.length > 0) {
    const memberCount = await WorkspaceMember.countDocuments({
      workspaceId,
      userId: { $in: data.assigneeIds },
    });

    if (memberCount !== data.assigneeIds.length) {
      throw Object.assign(new Error('One or more assignees are not members of this workspace'), {
        statusCode: 400,
      });
    }
  }

  return Task.create({
    workspaceId,
    title: data.title,
    description: data.description,
    status: data.status,
    assigneeIds: data.assigneeIds ?? [],
    createdBy: userId,
  });
}

export async function updateTask(
  workspaceId: string,
  taskId: string,
  data: UpdateTaskInput
) {
  if (data.assigneeIds && data.assigneeIds.length > 0) {
    const memberCount = await WorkspaceMember.countDocuments({
      workspaceId,
      userId: { $in: data.assigneeIds },
    });

    if (memberCount !== data.assigneeIds.length) {
      throw Object.assign(new Error('One or more assignees are not members of this workspace'), {
        statusCode: 400,
      });
    }
  }

  const task = await Task.findOneAndUpdate(
    { _id: taskId, workspaceId },
    { $set: data },
    { new: true }
  );

  if (!task) {
    throw Object.assign(new Error('Task not found'), { statusCode: 404 });
  }

  return task;
}

export async function deleteTask(workspaceId: string, taskId: string) {
  const task = await Task.findOneAndDelete({ _id: taskId, workspaceId });

  if (!task) {
    throw Object.assign(new Error('Task not found'), { statusCode: 404 });
  }
}
