'use client';

import { TaskFilters as Filters } from '@/services/task.service';
import { WorkspaceMember } from '@/types';
import { TASK_STATUS_LABELS } from '@/constants';

interface TaskFiltersProps {
  filters: Filters;
  members: WorkspaceMember[];
  onChange: (filters: Filters) => void;
}

export default function TaskFilters({ filters, members, onChange }: TaskFiltersProps) {
  return (
    <div className="flex items-center gap-3 flex-wrap">
      <select
        value={filters.status ?? ''}
        onChange={(e) => onChange({ ...filters, status: (e.target.value as Filters['status']) || undefined })}
        className="bg-card border border-border text-sm text-primary rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-accent/50"
      >
        <option value="">All Statuses</option>
        {Object.entries(TASK_STATUS_LABELS).map(([value, label]) => (
          <option key={value} value={value}>{label}</option>
        ))}
      </select>

      <select
        value={filters.assigneeId ?? ''}
        onChange={(e) => onChange({ ...filters, assigneeId: e.target.value || undefined })}
        className="bg-card border border-border text-sm text-primary rounded-md px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-accent/50"
      >
        <option value="">All Assignees</option>
        {members.map((m) => (
          <option key={m._id} value={typeof m.userId === 'object' ? m.userId._id : m.userId}>
            {typeof m.userId === 'object' ? m.userId.email : m.userId}
          </option>
        ))}
      </select>

      {(filters.status || filters.assigneeId) && (
        <button
          onClick={() => onChange({})}
          className="text-xs text-muted hover:text-primary transition-colors"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
