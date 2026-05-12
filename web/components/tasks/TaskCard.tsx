'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Task, TaskStatus } from '@/types';
import { TASK_STATUS_LABELS, TASK_STATUS_COLORS } from '@/constants';
import { Pencil, Trash2, Users } from 'lucide-react';

const ALL_STATUSES: TaskStatus[] = ['todo', 'in_progress', 'done'];

interface TaskCardProps {
  task: Task;
  canEdit: boolean;
  onEdit: (task: Task) => void;
  onDelete: (taskId: string) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

export default function TaskCard({ task, canEdit, onEdit, onDelete, onStatusChange }: TaskCardProps) {
  const [showAssignees, setShowAssignees] = useState(false);
  const [showStatus, setShowStatus] = useState(false);
  const assigneeRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);

  const closeAll = useCallback((e: MouseEvent) => {
    if (assigneeRef.current && !assigneeRef.current.contains(e.target as Node))
      setShowAssignees(false);
    if (statusRef.current && !statusRef.current.contains(e.target as Node))
      setShowStatus(false);
  }, []);

  useEffect(() => {
    document.addEventListener('mousedown', closeAll);
    return () => document.removeEventListener('mousedown', closeAll);
  }, [closeAll]);

  const assignees = task.assigneeIds ?? [];

  return (
    <div className="bg-card border border-border rounded-lg p-4 group">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <p className="text-primary text-sm font-medium truncate">{task.title}</p>
          {task.description && (
            <p className="text-muted text-xs mt-1 line-clamp-2">{task.description}</p>
          )}
        </div>
        {canEdit && (
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
            <button
              onClick={() => onEdit(task)}
              className="p-1 text-muted hover:text-primary rounded transition-colors"
            >
              <Pencil size={14} />
            </button>
            <button
              onClick={() => onDelete(task._id)}
              className="p-1 text-muted hover:text-danger rounded transition-colors"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}
      </div>
      <div className="flex items-center gap-2 mt-3">
        <div ref={statusRef} className="relative">
          <button
            type="button"
            disabled={!canEdit}
            onClick={() => canEdit && setShowStatus((o) => !o)}
            className={`text-xs px-2 py-0.5 rounded-full font-medium transition-opacity ${TASK_STATUS_COLORS[task.status]} ${canEdit ? 'cursor-pointer hover:opacity-75' : 'cursor-default'}`}
            title={canEdit ? 'Click to change status' : undefined}
          >
            {TASK_STATUS_LABELS[task.status]}
          </button>

          {showStatus && (
            <div className="absolute left-0 top-6 z-20 min-w-[130px] rounded-md border border-border bg-card shadow-lg py-1">
              {ALL_STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => { onStatusChange(task._id, s); setShowStatus(false); }}
                  className={`w-full text-left px-3 py-1.5 text-xs transition-colors hover:bg-border/30 ${
                    s === task.status ? 'font-semibold text-primary' : 'text-muted'
                  }`}
                >
                  <span className={`inline-block px-1.5 py-0.5 rounded-full mr-1.5 ${TASK_STATUS_COLORS[s]}`}>
                    {TASK_STATUS_LABELS[s]}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
        {assignees.length > 0 && (
          <div ref={assigneeRef} className="relative">
            <button
              type="button"
              onClick={() => setShowAssignees((o) => !o)}
              className="flex items-center gap-1 text-xs text-muted hover:text-primary transition-colors"
            >
              <Users size={12} />
              <span>{assignees.length === 1 ? assignees[0].email.split('@')[0] : `${assignees.length} members`}</span>
            </button>

            {showAssignees && (
              <div className="absolute left-0 top-5 z-20 min-w-[160px] rounded-md border border-border bg-card shadow-lg py-1">
                {assignees.map((a) => (
                  <div
                    key={a._id}
                    className="px-3 py-1.5 text-xs text-primary truncate"
                    title={a.email}
                  >
                    {a.email}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
