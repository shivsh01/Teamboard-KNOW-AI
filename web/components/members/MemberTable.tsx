'use client';

import { WorkspaceMember, MemberRole } from '@/types';
import { ROLE_LABELS, ROLE_COLORS } from '@/constants';
import { Trash2 } from 'lucide-react';

interface MemberTableProps {
  members: WorkspaceMember[];
  currentUserId: string;
  canManage: boolean;
  onRoleChange: (memberId: string, role: MemberRole) => void;
  onRemove: (memberId: string) => void;
}

export default function MemberTable({
  members,
  currentUserId,
  canManage,
  onRoleChange,
  onRemove,
}: MemberTableProps) {
  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-[#1e1e1e]">
            <th className="text-left px-4 py-3 text-muted font-medium">Email</th>
            <th className="text-left px-4 py-3 text-muted font-medium">Role</th>
            {canManage && <th className="px-4 py-3 w-10" />}
          </tr>
        </thead>
        <tbody>
          {members.map((member) => {
            const userId = typeof member.userId === 'object' ? member.userId._id : member.userId;
            const email = typeof member.userId === 'object' ? member.userId.email : member.userId;
            const isCurrentUser = userId === currentUserId;
            const isOwner = member.role === 'OWNER';

            return (
              <tr key={member._id} className="border-b border-border last:border-0 hover:bg-[#1e1e1e] transition-colors">
                <td className="px-4 py-3 text-primary">
                  {email}
                  {isCurrentUser && <span className="text-xs text-muted ml-2">(you)</span>}
                </td>
                <td className="px-4 py-3">
                  {canManage && !isOwner && !isCurrentUser ? (
                    <select
                      value={member.role}
                      onChange={(e) => onRoleChange(member._id, e.target.value as MemberRole)}
                      className="bg-card border border-border text-primary text-xs rounded px-2 py-1 focus:outline-none focus:ring-1 focus:ring-accent/50"
                    >
                      <option value="MEMBER">Member</option>
                      <option value="VIEWER">Viewer</option>
                    </select>
                  ) : (
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${ROLE_COLORS[member.role]}`}>
                      {ROLE_LABELS[member.role]}
                    </span>
                  )}
                </td>
                {canManage && (
                  <td className="px-4 py-3">
                    {!isOwner && !isCurrentUser && (
                      <button
                        onClick={() => onRemove(member._id)}
                        className="text-muted hover:text-danger transition-colors p-1 rounded"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
