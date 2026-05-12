import TasksView from '@/components/tasks/TasksView';

export default function WorkspacePage({ params }: { params: { workspaceId: string } }) {
  return <TasksView workspaceId={params.workspaceId} />;
}
