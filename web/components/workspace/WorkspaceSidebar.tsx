'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Workspace } from '@/types';
import { LayoutDashboard, Users, ChevronDown } from 'lucide-react';
import { clsx } from 'clsx';
import { useState } from 'react';

interface WorkspaceSidebarProps {
  workspaces: Workspace[];
  currentWorkspaceId: string;
}

export default function WorkspaceSidebar({ workspaces, currentWorkspaceId }: WorkspaceSidebarProps) {
  const pathname = usePathname();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const current = workspaces.find((w) => w._id === currentWorkspaceId);

  const navLinks = [
    { href: `/workspaces/${currentWorkspaceId}`, label: 'Tasks', icon: LayoutDashboard },
    { href: `/workspaces/${currentWorkspaceId}/members`, label: 'Members', icon: Users },
  ];

  return (
    <aside className="w-60 shrink-0 bg-card border-r border-border flex flex-col h-full">
      <div className="px-4 py-4 border-b border-border relative">
        <button
          onClick={() => setDropdownOpen(!dropdownOpen)}
          className="w-full flex items-center justify-between text-sm font-medium text-primary hover:text-primary/80 transition-colors"
        >
          <span className="truncate">{current?.name ?? 'Select workspace'}</span>
          <ChevronDown size={14} className={clsx('text-muted transition-transform', dropdownOpen && 'rotate-180')} />
        </button>

        {dropdownOpen && (
          <div className="absolute top-full left-0 right-0 z-10 bg-card border border-border rounded-b-lg shadow-lg py-1">
            {workspaces.map((ws) => (
              <Link
                key={ws._id}
                href={`/workspaces/${ws._id}`}
                onClick={() => setDropdownOpen(false)}
                className={clsx(
                  'block px-4 py-2 text-sm transition-colors',
                  ws._id === currentWorkspaceId
                    ? 'text-primary bg-[#2a2a2a]'
                    : 'text-muted hover:text-primary hover:bg-[#2a2a2a]'
                )}
              >
                {ws.name}
                {ws.role && <span className="text-xs text-muted ml-2">({ws.role})</span>}
              </Link>
            ))}
            <div className="border-t border-border mt-1 pt-1">
              <Link
                href="/workspaces"
                onClick={() => setDropdownOpen(false)}
                className="block px-4 py-2 text-xs text-muted hover:text-primary transition-colors"
              >
                + New workspace
              </Link>
            </div>
          </div>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {navLinks.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={clsx(
              'flex items-center gap-2.5 px-3 py-2 rounded-md text-sm transition-colors',
              pathname === href
                ? 'bg-accent/10 text-accent'
                : 'text-muted hover:text-primary hover:bg-[#2a2a2a]'
            )}
          >
            <Icon size={15} />
            {label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
