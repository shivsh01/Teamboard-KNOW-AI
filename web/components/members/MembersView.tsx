'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { inviteMemberSchema, InviteMemberFormData } from '@/schemas/member.schema';
import { useMembers, useInviteMember, useUpdateMemberRole, useRemoveMember } from '@/hooks/useMembers';
import { useMe } from '@/hooks/useAuth';
import { MemberRole } from '@/types';
import WorkspaceLayout from '@/components/layout/WorkspaceLayout';
import MemberTable from '@/components/members/MemberTable';
import Modal from '@/components/ui/Modal';
import FormInput from '@/components/ui/FormInput';
import Button from '@/components/ui/Button';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { UserPlus } from 'lucide-react';
import { getErrorMessage } from '@/lib/error';

interface MembersViewProps {
  workspaceId: string;
}

export default function MembersView({ workspaceId }: MembersViewProps) {
  const [showInvite, setShowInvite] = useState(false);

  const { data: me } = useMe();
  const { data: members = [], isLoading } = useMembers(workspaceId);
  const inviteMember = useInviteMember(workspaceId);
  const updateRole = useUpdateMemberRole(workspaceId);
  const removeMember = useRemoveMember(workspaceId);

  const myMembership = members.find(
    (m) => (typeof m.userId === 'object' ? m.userId._id : m.userId) === me?._id
  );
  const canManage = myMembership?.role === 'OWNER';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    reset,
  } = useForm<InviteMemberFormData>({
    resolver: zodResolver(inviteMemberSchema),
    defaultValues: { role: 'MEMBER' },
  });

  const onInviteSubmit = async (data: InviteMemberFormData) => {
    try {
      await inviteMember.mutateAsync({ email: data.email, role: data.role as MemberRole });
      reset();
      setShowInvite(false);
    } catch (err) {
      setError('root', { message: getErrorMessage(err, 'Failed to invite') });
    }
  };

  return (
    <WorkspaceLayout workspaceId={workspaceId}>
      <div className="max-w-3xl mx-auto px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-lg font-semibold text-primary">Members</h1>
            <p className="text-muted text-sm mt-0.5">
              {members.length} member{members.length !== 1 ? 's' : ''}
            </p>
          </div>
          {canManage && (
            <Button onClick={() => setShowInvite(true)}>
              <UserPlus size={15} />
              Invite Member
            </Button>
          )}
        </div>

        {isLoading && <LoadingSpinner className="py-16" />}

        {!isLoading && members.length > 0 && me && (
          <MemberTable
            members={members}
            currentUserId={me._id}
            canManage={canManage}
            onRoleChange={(memberId, role) => updateRole.mutate({ memberId, role })}
            onRemove={(memberId) => removeMember.mutate(memberId)}
          />
        )}
      </div>

      {showInvite && (
        <Modal title="Invite Member" onClose={() => setShowInvite(false)}>
          <form onSubmit={handleSubmit(onInviteSubmit)} className="flex flex-col gap-4">
            <FormInput
              label="Email"
              type="email"
              placeholder="teammate@example.com"
              error={errors.email?.message}
              {...register('email')}
            />
            <div className="flex flex-col gap-1">
              <label className="text-sm text-muted font-medium">Role</label>
              <select
                className="w-full px-3 py-2 rounded-md bg-card border border-border text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
                {...register('role')}
              >
                <option value="MEMBER">Member</option>
                <option value="VIEWER">Viewer</option>
              </select>
            </div>
            {errors.root && (
              <p className="text-xs text-danger">{errors.root.message}</p>
            )}
            <div className="flex justify-end gap-3">
              <Button variant="secondary" type="button" onClick={() => setShowInvite(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting}>Send Invite</Button>
            </div>
          </form>
        </Modal>
      )}
    </WorkspaceLayout>
  );
}
