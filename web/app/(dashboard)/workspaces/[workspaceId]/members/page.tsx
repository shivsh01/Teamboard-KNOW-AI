import MembersView from '@/components/members/MembersView';

export default function MembersPage({ params }: { params: { workspaceId: string } }) {
  return <MembersView workspaceId={params.workspaceId} />;
}
