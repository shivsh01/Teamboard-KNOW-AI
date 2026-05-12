'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { WorkspaceMember } from '@/types';

interface AssigneeDropdownProps {
  members: WorkspaceMember[];
  value: string[];
  onChange: (ids: string[]) => void;
}

export default function AssigneeDropdown({ members, value, onChange }: AssigneeDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const getEmail = (m: WorkspaceMember) =>
    typeof m.userId === 'object' ? m.userId.email : m.userId;
  const getUid = (m: WorkspaceMember) =>
    typeof m.userId === 'object' ? m.userId._id : m.userId;

  const toggle = (uid: string) =>
    onChange(value.includes(uid) ? value.filter((id) => id !== uid) : [...value, uid]);

  const label =
    value.length === 0
      ? 'Unassigned'
      : value.length === 1
        ? getEmail(members.find((m) => getUid(m) === value[0]) ?? members[0]) ?? '1 member'
        : `${value.length} members`;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between px-3 py-2 rounded-md bg-card border border-border text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
      >
        <span className={value.length === 0 ? 'text-muted' : 'text-primary'}>{label}</span>
        <ChevronDown size={14} className={`text-muted transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-10 mt-1 w-full rounded-md border border-border bg-card shadow-lg overflow-hidden">
          {members.length === 0 && (
            <p className="px-3 py-2 text-xs text-muted">No members in this workspace</p>
          )}
          {members.map((m) => {
            const uid = getUid(m);
            const email = getEmail(m);
            const selected = value.includes(uid);
            return (
              <button
                key={m._id}
                type="button"
                onClick={() => toggle(uid)}
                className={`w-full flex items-center justify-between px-3 py-2 text-sm text-primary hover:bg-border/30 transition-colors ${selected ? 'bg-border/10' : ''}`}
              >
                <span>{email}</span>
                {selected && <Check size={13} className="text-accent shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
