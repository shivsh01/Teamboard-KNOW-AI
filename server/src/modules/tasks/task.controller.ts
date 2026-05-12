import { Request, Response } from 'express';
import { createTaskSchema, updateTaskSchema, taskFiltersSchema } from './task.validation';
import { getWorkspaceTasks, createTask, updateTask, deleteTask } from './task.service';

export async function listTasksHandler(req: Request, res: Response): Promise<void> {
  const { workspaceId } = req.params;
  const filters = taskFiltersSchema.parse(req.query);
  const tasks = await getWorkspaceTasks(workspaceId as string, filters);
  res.json({ success: true, data: { tasks } });
}

export async function createTaskHandler(req: Request, res: Response): Promise<void> {
  const { workspaceId } = req.params;
  const userId = req.user!._id.toString();
  const data = createTaskSchema.parse(req.body);
  if (req.membership?.role !== 'OWNER') {
    data.assigneeIds = [];
  }
  const task = await createTask(workspaceId as string, userId, data);
  res.status(201).json({ success: true, data: { task } });
}

export async function updateTaskHandler(req: Request, res: Response): Promise<void> {
  const { workspaceId, taskId } = req.params;
  const data = updateTaskSchema.parse(req.body);
  if (req.membership?.role !== 'OWNER') {
    delete data.assigneeIds;
  }
  const task = await updateTask(workspaceId as string, taskId as string, data);
  res.json({ success: true, data: { task } });
}

export async function deleteTaskHandler(req: Request, res: Response): Promise<void> {
  const { workspaceId, taskId } = req.params;
  await deleteTask(workspaceId as string, taskId as string);
  res.json({ success: true, message: 'Task deleted' });
}
