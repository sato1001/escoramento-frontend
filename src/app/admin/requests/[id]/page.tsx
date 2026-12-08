import { AdminRequestDetail } from '@/features/requests/admin-request-detail';

export default async function AdminRequestDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AdminRequestDetail requestId={id} />;
}
