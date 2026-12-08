import { PublicRequestForm } from '@/features/requests/public-request-form';

export default function HomePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Solicitar Locação de Equipamentos
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Preencha seus dados, descreva a necessidade da obra e anexe plantas ou documentos de apoio.
        </p>
      </div>

      <PublicRequestForm />
    </div>
  );
}
