export const TASK_STATUS_LABELS: Record<string, string> = {
  todo: 'To Do',
  in_progress: 'In Progress',
  done: 'Done',
};

export const TASK_STATUS_COLORS: Record<string, string> = {
  todo: 'bg-zinc-700 text-zinc-300',
  in_progress: 'bg-blue-900/50 text-blue-300',
  done: 'bg-green-900/50 text-green-300',
};

export const ROLE_LABELS: Record<string, string> = {
  OWNER: 'Owner',
  MEMBER: 'Member',
  VIEWER: 'Viewer',
};

export const ROLE_COLORS: Record<string, string> = {
  OWNER: 'bg-amber-900/50 text-amber-300',
  MEMBER: 'bg-blue-900/50 text-blue-300',
  VIEWER: 'bg-zinc-700 text-zinc-300',
};
