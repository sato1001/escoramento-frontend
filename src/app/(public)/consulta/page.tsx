import { Suspense } from 'react';
import { StatusLookupForm } from '@/features/requests/status-lookup-form';

export default function ConsultaPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Consultar Status da Solicitação
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Informe o protocolo e o token de consulta fornecidos no momento da criação.
        </p>
      </div>

      <Suspense fallback={<div className="text-sm text-slate-500">Carregando formulário...</div>}>
        <StatusLookupForm />
      </Suspense>
    </div>
  );
}
