'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useAdminAuth } from '@/components/layout/admin-shell';
import { STATUS_LABELS, StatusBadge } from '@/components/ui/status-badge';
import { ApiClientError, apiFetch } from '@/lib/api/client';
import type { PaginatedRequestsResponse, RequestStatus } from '@/lib/api/types';

const VALID_STATUSES: readonly RequestStatus[] = [
  'PENDING',
  'UNDER_REVIEW',
  'APPROVED',
  'CANCELLED',
];

const STATUS_FILTERS: Array<{ value: '' | RequestStatus; label: string }> = [
  { value: '', label: 'Todos os status' },
  { value: 'PENDING', label: STATUS_LABELS.PENDING },
  { value: 'UNDER_REVIEW', label: STATUS_LABELS.UNDER_REVIEW },
  { value: 'APPROVED', label: STATUS_LABELS.APPROVED },
  { value: 'CANCELLED', label: STATUS_LABELS.CANCELLED },
];

export function AdminRequestsList() {
  const { token, handleUnauthorized } = useAdminAuth();
  const searchParams = useSearchParams();
  const initialStatusParam = searchParams.get('status') ?? '';
  const initialStatus: '' | RequestStatus = VALID_STATUSES.includes(
    initialStatusParam as RequestStatus,
  )
    ? (initialStatusParam as RequestStatus)
    : '';

  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<'' | RequestStatus>(initialStatus);
  const [data, setData] = useState<PaginatedRequestsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setStatusFilter(initialStatus);
    setPage(1);
  }, [initialStatus]);

  const fetchRequests = useCallback(
    async (targetPage: number, status: '' | RequestStatus) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({
          page: String(targetPage),
          limit: '10',
        });
        if (status) {
          params.set('status', status);
        }
        const res = await apiFetch<PaginatedRequestsResponse>(
          `/api/admin/requests?${params.toString()}`,
          { token },
        );
        setData(res);
      } catch (err) {
        if (err instanceof ApiClientError && err.status === 401) {
          handleUnauthorized();
          return;
        }
        setError(
          err instanceof ApiClientError ? err.message : 'Erro ao carregar solicitações.',
        );
      } finally {
        setLoading(false);
      }
    },
    [token, handleUnauthorized],
  );

  useEffect(() => {
    void fetchRequests(page, statusFilter);
  }, [page, statusFilter, fetchRequests]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Solicitações</h1>
        <p className="text-sm text-slate-600">
          Listagem completa com filtro por status e paginação no servidor.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-3">
          <label htmlFor="status-filter" className="text-sm font-medium text-slate-700">
            Filtrar por status:
          </label>
          <select
            id="status-filter"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as '' | RequestStatus);
              setPage(1);
            }}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm focus:border-blue-500 focus:outline-none"
          >
            {STATUS_FILTERS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {data && (
          <p className="text-xs text-slate-500">
            Total encontrado: <strong>{data.meta.total}</strong>
          </p>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Carregando solicitações...</div>
        ) : !data || data.items.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Nenhuma solicitação encontrada para o filtro selecionado.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Protocolo</th>
                  <th className="px-4 py-3">Cliente</th>
                  <th className="px-4 py-3">E-mail</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Criada em</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.items.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-900">
                      {item.protocolCode}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">{item.customerName}</td>
                    <td className="px-4 py-3 text-slate-600">{item.customerEmail}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-500">
                      {new Date(item.createdAt).toLocaleString('pt-BR')}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href={`/admin/requests/${item.id}`}
                        className="font-medium text-blue-600 hover:text-blue-800"
                      >
                        Detalhes
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {data && data.meta.totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-600">
            Página {data.meta.page} de {data.meta.totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Anterior
            </button>
            <button
              type="button"
              disabled={page >= data.meta.totalPages || loading}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Próxima
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
