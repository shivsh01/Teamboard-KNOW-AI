import { Request, Response } from 'express';
import { createWorkspaceSchema } from './workspace.validation';
import {
  createWorkspace,
  getUserWorkspaces,
  getWorkspaceById,
  deleteWorkspace,
} from './workspace.service';

export async function createWorkspaceHandler(req: Request, res: Response): Promise<void> {
  const data = createWorkspaceSchema.parse(req.body);
  const userId = req.user!._id.toString();
  const workspace = await createWorkspace(userId, data);
  res.status(201).json({ success: true, data: { workspace } });
}

export async function listWorkspacesHandler(req: Request, res: Response): Promise<void> {
  const userId = req.user!._id.toString();
  const workspaces = await getUserWorkspaces(userId);
  res.json({ success: true, data: { workspaces } });
}

export async function getWorkspaceHandler(req: Request, res: Response): Promise<void> {
  const workspace = await getWorkspaceById(req.params['workspaceId'] as string);
  if (!workspace) {
    res.status(404).json({ success: false, message: 'Workspace not found' });
    return;
  }
  res.json({ success: true, data: { workspace } });
}

export async function deleteWorkspaceHandler(req: Request, res: Response): Promise<void> {
  await deleteWorkspace(req.params['workspaceId'] as string);
  res.json({ success: true, message: 'Workspace deleted' });
}
