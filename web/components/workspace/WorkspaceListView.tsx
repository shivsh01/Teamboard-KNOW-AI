'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createWorkspaceSchema, CreateWorkspaceFormData } from '@/schemas/workspace.schema';
import { useWorkspaces, useCreateWorkspace, useDeleteWorkspace } from '@/hooks/useWorkspaces';
import Header from '@/components/layout/Header';
import Button from '@/components/ui/Button';
import FormInput from '@/components/ui/FormInput';
import Modal from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import { Trash2, Plus, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function WorkspaceListView() {
  const router = useRouter();
  const [showCreate, setShowCreate] = useState(false);
  const { data: workspaces, isLoading } = useWorkspaces();
  const createWorkspace = useCreateWorkspace();
  const deleteWorkspace = useDeleteWorkspace();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<CreateWorkspaceFormData>({ resolver: zodResolver(createWorkspaceSchema) });

  const onCreateSubmit = async (data: CreateWorkspaceFormData) => {
    const ws = await createWorkspace.mutateAsync(data.name);
    reset();
    setShowCreate(false);
    router.push(`/workspaces/${ws._id}`);
  };

  return (
    <div className="min-h-screen bg-bg flex flex-col">
      <Header />
      <main className="flex-1 max-w-3xl mx-auto w-full px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-xl font-semibold text-primary">Your Workspaces</h1>
            <p className="text-muted text-sm mt-0.5">Select or create a workspace to get started</p>
          </div>
          <Button onClick={() => setShowCreate(true)}>
            <Plus size={15} />
            New Workspace
          </Button>
        </div>

        {isLoading && <LoadingSpinner className="py-16" />}

        {!isLoading && (!workspaces || workspaces.length === 0) && (
          <EmptyState
            title="No workspaces yet"
            description="Create your first workspace to start managing tasks"
            action={
              <Button onClick={() => setShowCreate(true)}>
                <Plus size={15} />
                Create Workspace
              </Button>
            }
          />
        )}

        {workspaces && workspaces.length > 0 && (
          <div className="flex flex-col gap-3">
            {workspaces.map((ws) => (
              <div
                key={ws._id}
                className="bg-card border border-border rounded-lg px-5 py-4 flex items-center justify-between group"
              >
                <div>
                  <p className="text-primary font-medium">{ws.name}</p>
                  <p className="text-muted text-xs mt-0.5">{ws.role}</p>
                </div>
                <div className="flex items-center gap-2">
                  {ws.role === 'OWNER' && (
                    <button
                      onClick={() => deleteWorkspace.mutate(ws._id)}
                      className="p-1.5 text-muted hover:text-danger transition-colors rounded opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                  <Link
                    href={`/workspaces/${ws._id}`}
                    className="flex items-center gap-1.5 text-sm text-accent hover:underline"
                  >
                    Open <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {showCreate && (
        <Modal title="Create Workspace" onClose={() => setShowCreate(false)}>
          <form onSubmit={handleSubmit(onCreateSubmit)} className="flex flex-col gap-4">
            <FormInput
              label="Workspace name"
              placeholder="e.g. Engineering, Marketing"
              error={errors.name?.message}
              {...register('name')}
            />
            <div className="flex justify-end gap-3">
              <Button variant="secondary" type="button" onClick={() => setShowCreate(false)}>
                Cancel
              </Button>
              <Button type="submit" loading={isSubmitting}>Create</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
