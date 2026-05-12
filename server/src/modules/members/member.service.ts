import { User } from '../users/user.model';
import { WorkspaceMember } from './member.model';
import { InviteMemberInput, UpdateMemberInput } from './member.validation';

export async function getWorkspaceMembers(workspaceId: string) {
  return WorkspaceMember.find({ workspaceId })
    .populate('userId', 'email createdAt')
    .lean();
}

export async function inviteMember(workspaceId: string, data: InviteMemberInput) {
  const user = await User.findOne({ email: data.email });
  if (!user) {
    throw Object.assign(new Error('User with that email does not exist'), { statusCode: 404 });
  }

  const existing = await WorkspaceMember.findOne({ workspaceId, userId: user._id });
  if (existing) {
    throw Object.assign(new Error('User is already a member of this workspace'), { statusCode: 409 });
  }

  const member = await WorkspaceMember.create({
    workspaceId,
    userId: user._id,
    role: data.role,
  });

  return member.populate('userId', 'email createdAt');
}

export async function updateMemberRole(
  workspaceId: string,
  memberId: string,
  data: UpdateMemberInput
) {
  const member = await WorkspaceMember.findOneAndUpdate(
    { _id: memberId, workspaceId },
    { role: data.role },
    { new: true }
  );

  if (!member) {
    throw Object.assign(new Error('Member not found'), { statusCode: 404 });
  }

  return member;
}

export async function removeMember(workspaceId: string, memberId: string, requestingUserId: string) {
  const member = await WorkspaceMember.findOne({ _id: memberId, workspaceId });

  if (!member) {
    throw Object.assign(new Error('Member not found'), { statusCode: 404 });
  }

  if (member.role === 'OWNER') {
    throw Object.assign(new Error('Cannot remove the workspace owner'), { statusCode: 403 });
  }

  if (member.userId.toString() === requestingUserId) {
    throw Object.assign(new Error('Cannot remove yourself'), { statusCode: 403 });
  }

  await WorkspaceMember.findByIdAndDelete(memberId);
}
