'use client';

import { useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { StatusBadge } from '@/components/ui/status-badge';
import { ApiClientError, apiFetch } from '@/lib/api/client';
import type { PublicStatusResponse } from '@/lib/api/types';

export function StatusLookupForm() {
  const searchParams = useSearchParams();
  const [identifier, setIdentifier] = useState(searchParams.get('protocolo') ?? '');
  const [token, setToken] = useState(searchParams.get('token') ?? '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PublicStatusResponse | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await apiFetch<PublicStatusResponse>(
        `/api/requests/${encodeURIComponent(identifier.trim())}/status`,
        {
          method: 'POST',
          body: { token: token.trim() },
        },
      );
      setResult(data);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError('Não foi possível consultar o status.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            {error}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="identifier" className="mb-1 block text-sm font-medium text-slate-700">
              Protocolo ou ID da solicitação *
            </label>
            <input
              id="identifier"
              type="text"
              required
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Ex: ESC-2026-A1B2C3D4"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="token" className="mb-1 block text-sm font-medium text-slate-700">
              Token de consulta *
            </label>
            <input
              id="token"
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Cole o token recebido na criação"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {loading ? 'Consultando...' : 'Consultar Status'}
        </button>
      </form>

      {result && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                Protocolo
              </p>
              <p className="font-mono text-lg font-bold text-slate-900">{result.protocolCode}</p>
            </div>
            <StatusBadge status={result.status} />
          </div>

          <div className="grid gap-2 border-t border-slate-100 pt-4 text-sm text-slate-600 sm:grid-cols-2">
            <div>
              <span className="font-medium text-slate-700">Criada em: </span>
              {new Date(result.createdAt).toLocaleString('pt-BR')}
            </div>
            <div>
              <span className="font-medium text-slate-700">Última atualização: </span>
              {new Date(result.updatedAt).toLocaleString('pt-BR')}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
