import { Request, Response } from 'express';
import { inviteMemberSchema, updateMemberSchema } from './member.validation';
import {
  getWorkspaceMembers,
  inviteMember,
  updateMemberRole,
  removeMember,
} from './member.service';

export async function listMembersHandler(req: Request, res: Response): Promise<void> {
  const { workspaceId } = req.params;
  const members = await getWorkspaceMembers(workspaceId as string);
  res.json({ success: true, data: { members } });
}

export async function inviteMemberHandler(req: Request, res: Response): Promise<void> {
  const { workspaceId } = req.params;
  const data = inviteMemberSchema.parse(req.body);
  const member = await inviteMember(workspaceId as string, data);
  res.status(201).json({ success: true, data: { member } });
}

export async function updateMemberHandler(req: Request, res: Response): Promise<void> {
  const { workspaceId, memberId } = req.params;
  const data = updateMemberSchema.parse(req.body);
  const member = await updateMemberRole(workspaceId as string, memberId as string, data);
  res.json({ success: true, data: { member } });
}

export async function removeMemberHandler(req: Request, res: Response): Promise<void> {
  const { workspaceId, memberId } = req.params;
  const requestingUserId = req.user!._id.toString();
  await removeMember(workspaceId as string, memberId as string, requestingUserId);
  res.json({ success: true, message: 'Member removed Successfully' });
}
