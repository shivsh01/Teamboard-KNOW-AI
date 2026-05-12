'use client';

import { useMe, useLogout } from '@/hooks/useAuth';
import { LogOut } from 'lucide-react';

export default function Header() {
  const { data: user } = useMe();
  const logout = useLogout();

  return (
    <header className="h-14 border-b border-border bg-card flex items-center justify-between px-6 shrink-0">
      <span className="text-primary font-semibold tracking-tight">TeamBoard</span>
      <div className="flex items-center gap-4">
        <span className="text-muted text-sm">{user?.email}</span>
        <button
          onClick={() => logout.mutate()}
          className="flex items-center gap-1.5 text-sm text-muted hover:text-primary transition-colors"
        >
          <LogOut size={14} />
          Sign out
        </button>
      </div>
    </header>
  );
}
