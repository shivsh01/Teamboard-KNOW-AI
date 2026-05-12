'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { updateTaskSchema, UpdateTaskFormData } from '@/schemas/task.schema';
import { Task, WorkspaceMember } from '@/types';
import Modal from '@/components/ui/Modal';
import FormInput from '@/components/ui/FormInput';
import Button from '@/components/ui/Button';
import AssigneeDropdown from '@/components/tasks/AssigneeDropdown';
import { TASK_STATUS_LABELS } from '@/constants';
import axios from 'axios';

interface EditTaskModalProps {
  task: Task;
  members: WorkspaceMember[];
  isOwner: boolean;
  onClose: () => void;
  onSubmit: (taskId: string, data: UpdateTaskFormData) => Promise<unknown>;
}

export default function EditTaskModal({ task, members, isOwner, onClose, onSubmit }: EditTaskModalProps) {
  const currentAssigneeIds: string[] = (task.assigneeIds ?? []).map((a) =>
    typeof a === 'object' ? a._id : (a as string)
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
    setError,
  } = useForm<UpdateTaskFormData>({
    resolver: zodResolver(updateTaskSchema),
    defaultValues: {
      title: task.title,
      description: task.description ?? '',
      status: task.status,
      assigneeIds: currentAssigneeIds,
    },
  });

  const handleEdit = async (data: UpdateTaskFormData) => {
    try {
      await onSubmit(task._id, data);
      onClose();
    } catch (err) {
      const message = axios.isAxiosError(err)
        ? err.response?.data?.message ?? 'Failed to update task'
        : 'Failed to update task';
      setError('root', { message });
    }
  };

  return (
    <Modal title="Edit Task" onClose={onClose}>
      <form onSubmit={handleSubmit(handleEdit)} className="flex flex-col gap-4">
        <FormInput
          label="Title"
          placeholder="Task title"
          error={errors.title?.message}
          {...register('title')}
        />

        <div className="flex flex-col gap-1">
          <label className="text-sm text-muted font-medium">Description</label>
          <textarea
            placeholder="Optional description"
            rows={3}
            className="w-full px-3 py-2 rounded-md bg-card border border-border text-primary text-sm placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-accent/50 resize-none"
            {...register('description')}
          />
        </div>

        <div className="flex flex-col gap-1">
          <label className="text-sm text-muted font-medium">Status</label>
          <select
            className="w-full px-3 py-2 rounded-md bg-card border border-border text-primary text-sm focus:outline-none focus:ring-2 focus:ring-accent/50"
            {...register('status')}
          >
            {Object.entries(TASK_STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        {isOwner && (
          <div className="flex flex-col gap-1">
            <label className="text-sm text-muted font-medium">Assignees</label>
            <AssigneeDropdown
              members={members}
              value={(watch('assigneeIds') as string[]) ?? []}
              onChange={(ids) => setValue('assigneeIds', ids)}
            />
          </div>
        )}

        {errors.root && <p className="text-xs text-danger">{errors.root.message}</p>}

        <div className="flex justify-end gap-3 pt-1">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={isSubmitting}>Save Changes</Button>
        </div>
      </form>
    </Modal>
  );
}
