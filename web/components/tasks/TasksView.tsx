'use client';

import { useState } from 'react';
import { useTasks, useCreateTask, useUpdateTask, useDeleteTask } from '@/hooks/useTasks';
import { useMembers } from '@/hooks/useMembers';
import { useMe } from '@/hooks/useAuth';
import WorkspaceLayout from '@/components/layout/WorkspaceLayout';
import TaskCard from '@/components/tasks/TaskCard';
import TaskFiltersBar from '@/components/tasks/TaskFilters';
import CreateTaskModal from '@/components/tasks/CreateTaskModal';
import EditTaskModal from '@/components/tasks/EditTaskModal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import EmptyState from '@/components/ui/EmptyState';
import Button from '@/components/ui/Button';
import { Plus } from 'lucide-react';
import { Task } from '@/types';
import { TaskFilters } from '@/services/task.service';

interface TasksViewProps {
  workspaceId: string;
}

export default function TasksView({ workspaceId }: TasksViewProps) {
  const [filters, setFilters] = useState<TaskFilters>({});
  const [showCreate, setShowCreate] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const { data: me } = useMe();
  const { data: members = [] } = useMembers(workspaceId);
  const { data: tasks, isLoading } = useTasks(workspaceId, filters);
  const createTask = useCreateTask(workspaceId);
  const updateTask = useUpdateTask(workspaceId);
  const deleteTask = useDeleteTask(workspaceId);

  const myMembership = members.find(
    (m) => (typeof m.userId === 'object' ? m.userId._id : m.userId) === me?._id
  );
  const canEdit = myMembership?.role === 'OWNER' || myMembership?.role === 'MEMBER';
  const isOwner = myMembership?.role === 'OWNER';

  return (
    <WorkspaceLayout workspaceId={workspaceId}>
      <div className="max-w-5xl mx-auto px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-lg font-semibold text-primary">Tasks</h1>
            <p className="text-muted text-sm mt-0.5">{tasks?.length ?? 0} tasks</p>
          </div>
          {canEdit && (
            <Button onClick={() => setShowCreate(true)}>
              <Plus size={15} />
              New Task
            </Button>
          )}
        </div>

        <div className="mb-5">
          <TaskFiltersBar filters={filters} members={members} onChange={setFilters} />
        </div>

        {isLoading && <LoadingSpinner className="py-16" />}

        {!isLoading && (!tasks || tasks.length === 0) && (
          <EmptyState
            title="No tasks found"
            description={
              Object.keys(filters).length > 0
                ? 'Try clearing filters'
                : 'Create the first task for this workspace'
            }
            action={
              canEdit ? (
                <Button onClick={() => setShowCreate(true)}>
                  <Plus size={15} />
                  New Task
                </Button>
              ) : undefined
            }
          />
        )}

        {tasks && tasks.length > 0 && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                canEdit={canEdit}
                onEdit={setEditingTask}
                onDelete={(id) => deleteTask.mutate(id)}
                onStatusChange={(id, status) =>
                  updateTask.mutate({ taskId: id, payload: { status } })
                }
              />
            ))}
          </div>
        )}
      </div>

      {editingTask && (
        <EditTaskModal
          task={editingTask}
          members={members}
          isOwner={isOwner}
          onClose={() => setEditingTask(null)}
          onSubmit={(taskId, data) => updateTask.mutateAsync({ taskId, payload: data })}
        />
      )}

      {showCreate && (
        <CreateTaskModal
          workspaceId={workspaceId}
          members={members}
          isOwner={isOwner}
          onClose={() => setShowCreate(false)}
          onSubmit={(data) => createTask.mutateAsync(data)}
        />
      )}
    </WorkspaceLayout>
  );
}
