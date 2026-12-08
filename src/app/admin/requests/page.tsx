import { Suspense } from 'react';
import { AdminRequestsList } from '@/features/requests/admin-requests-list';

export default function AdminRequestsPage() {
  return (
    <Suspense fallback={<div className="text-sm text-slate-500">Carregando solicitações...</div>}>
      <AdminRequestsList />
    </Suspense>
  );
}
