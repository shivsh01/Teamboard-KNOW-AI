'use client';

import { ReactNode } from 'react';
import { useWorkspaces } from '@/hooks/useWorkspaces';
import Header from '@/components/layout/Header';
import WorkspaceSidebar from '@/components/workspace/WorkspaceSidebar';

interface WorkspaceLayoutProps {
  workspaceId: string;
  children: ReactNode;
}

export default function WorkspaceLayout({ workspaceId, children }: WorkspaceLayoutProps) {
  const { data: workspaces } = useWorkspaces();

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        {workspaces && (
          <WorkspaceSidebar workspaces={workspaces} currentWorkspaceId={workspaceId} />
        )}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
