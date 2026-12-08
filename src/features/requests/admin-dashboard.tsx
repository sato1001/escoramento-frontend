'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { useAdminAuth } from '@/components/layout/admin-shell';
import { StatusBadge } from '@/components/ui/status-badge';
import { ApiClientError, apiFetch } from '@/lib/api/client';
import type { AdminRequest, PaginatedRequestsResponse } from '@/lib/api/types';

interface DashboardMetrics {
  total: number;
  pending: number;
  underReview: number;
  approved: number;
  cancelled: number;
  recent: AdminRequest[];
}

export function AdminDashboard() {
  const { token, handleUnauthorized } = useAdminAuth();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [allRes, pendingRes, reviewRes, approvedRes, cancelledRes] = await Promise.all([
        apiFetch<PaginatedRequestsResponse>('/api/admin/requests?page=1&limit=5', { token }),
        apiFetch<PaginatedRequestsResponse>(
          '/api/admin/requests?page=1&limit=1&status=PENDING',
          { token },
        ),
        apiFetch<PaginatedRequestsResponse>(
          '/api/admin/requests?page=1&limit=1&status=UNDER_REVIEW',
          { token },
        ),
        apiFetch<PaginatedRequestsResponse>(
          '/api/admin/requests?page=1&limit=1&status=APPROVED',
          { token },
        ),
        apiFetch<PaginatedRequestsResponse>(
          '/api/admin/requests?page=1&limit=1&status=CANCELLED',
          { token },
        ),
      ]);

      setMetrics({
        total: allRes.meta.total,
        pending: pendingRes.meta.total,
        underReview: reviewRes.meta.total,
        approved: approvedRes.meta.total,
        cancelled: cancelledRes.meta.total,
        recent: allRes.items,
      });
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        handleUnauthorized();
        return;
      }
      setError(
        err instanceof ApiClientError ? err.message : 'Não foi possível carregar os indicadores.',
      );
    } finally {
      setLoading(false);
    }
  }, [token, handleUnauthorized]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-600">Visão geral das solicitações de locação.</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Carregando indicadores...
        </div>
      </div>
    );
  }

  if (error || !metrics) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error ?? 'Erro ao carregar indicadores.'}
        </div>
        <button
          type="button"
          onClick={() => void loadDashboard()}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  const cards = [
    {
      label: 'Total de Solicitações',
      value: metrics.total,
      href: '/admin/requests',
      accent: 'border-slate-200 text-slate-900',
    },
    {
      label: 'Pendentes',
      value: metrics.pending,
      href: '/admin/requests?status=PENDING',
      accent: 'border-amber-200 text-amber-700',
    },
    {
      label: 'Em Análise',
      value: metrics.underReview,
      href: '/admin/requests?status=UNDER_REVIEW',
      accent: 'border-blue-200 text-blue-700',
    },
    {
      label: 'Aprovadas',
      value: metrics.approved,
      href: '/admin/requests?status=APPROVED',
      accent: 'border-emerald-200 text-emerald-700',
    },
    {
      label: 'Canceladas',
      value: metrics.cancelled,
      href: '/admin/requests?status=CANCELLED',
      accent: 'border-rose-200 text-rose-700',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-600">
            Indicadores em tempo real das solicitações registradas.
          </p>
        </div>

        <Link
          href="/admin/requests"
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
        >
          Gerenciar solicitações
        </Link>
      </div>

      {/* Cards de Indicadores */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className={`rounded-xl border bg-white p-5 shadow-sm transition-shadow hover:shadow-md ${card.accent}`}
          >
            <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
              {card.label}
            </p>
            <p className="mt-2 text-3xl font-bold">{card.value}</p>
          </Link>
        ))}
      </div>

      {/* Solicitações Recentes */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-semibold text-slate-900">Solicitações Recentes</h2>
          <Link
            href="/admin/requests"
            className="text-xs font-medium text-blue-600 hover:text-blue-800"
          >
            Ver todas →
          </Link>
        </div>

        {metrics.recent.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Nenhuma solicitação cadastrada até o momento.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Protocolo</th>
                  <th className="px-5 py-3">Cliente</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Criada em</th>
                  <th className="px-5 py-3 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {metrics.recent.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-5 py-3 font-mono text-xs font-semibold text-slate-900">
                      {item.protocolCode}
                    </td>
                    <td className="px-5 py-3 font-medium text-slate-900">{item.customerName}</td>
                    <td className="px-5 py-3">
                      <StatusBadge status={item.status} />
                    </td>
                    <td className="px-5 py-3 text-xs text-slate-500">
                      {new Date(item.createdAt).toLocaleString('pt-BR')}
                    </td>
                    <td className="px-5 py-3 text-right">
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
      </section>
    </div>
  );
}
