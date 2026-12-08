'use client';

import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { STATUS_LABELS, StatusBadge } from '@/components/ui/status-badge';
import { AdminLoginForm } from '@/features/auth/admin-login-form';
import { clearAdminToken, getAdminToken } from '@/features/auth/auth-storage';
import { ApiClientError, apiFetch } from '@/lib/api/client';
import type {
  AdminRequest,
  AdminRequestDetailResponse,
  DocumentItem,
  RequestStatus,
  SignedUrlResponse,
} from '@/lib/api/types';

export function AdminRequestDetail({ requestId }: { requestId: string }) {
  const [token, setToken] = useState<string | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [request, setRequest] = useState<AdminRequest | null>(null);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null,
  );

  // Campos de edição
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [description, setDescription] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [uploadingDocs, setUploadingDocs] = useState(false);

  useEffect(() => {
    setToken(getAdminToken());
    setHydrated(true);
  }, []);

  const loadDetail = useCallback(
    async (activeToken: string) => {
      setLoading(true);
      try {
        const data = await apiFetch<AdminRequestDetailResponse>(
          `/api/admin/requests/${requestId}`,
          { token: activeToken },
        );
        setRequest(data.request);
        setDocuments(data.documents);
        setCustomerName(data.request.customerName);
        setCustomerEmail(data.request.customerEmail);
        setCustomerPhone(data.request.customerPhone);
        setDescription(data.request.description);
      } catch (err) {
        if (err instanceof ApiClientError && err.status === 401) {
          clearAdminToken();
          setToken(null);
          return;
        }
        setFeedback({
          type: 'error',
          message: err instanceof ApiClientError ? err.message : 'Erro ao carregar solicitação.',
        });
      } finally {
        setLoading(false);
      }
    },
    [requestId],
  );

  useEffect(() => {
    if (token) {
      void loadDetail(token);
    } else if (hydrated) {
      setLoading(false);
    }
  }, [token, hydrated, loadDetail]);

  if (!hydrated) {
    return <p className="text-sm text-slate-500">Carregando...</p>;
  }

  if (!token) {
    return <AdminLoginForm onSuccess={() => setToken(getAdminToken())} />;
  }

  if (loading) {
    return <p className="text-sm text-slate-500">Carregando detalhes...</p>;
  }

  if (!request) {
    return (
      <div className="space-y-4">
        {feedback && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            {feedback.message}
          </div>
        )}
        <Link href="/admin" className="text-sm font-medium text-blue-600 hover:underline">
          ← Voltar para listagem
        </Link>
      </div>
    );
  }

  async function handleSaveEdit(event: React.FormEvent) {
    event.preventDefault();
    if (!token) return;
    setSavingEdit(true);
    setFeedback(null);

    try {
      const res = await apiFetch<{ request: AdminRequest }>(`/api/admin/requests/${requestId}`, {
        method: 'PATCH',
        token,
        body: { customerName, customerEmail, customerPhone, description },
      });
      setRequest(res.request);
      setFeedback({ type: 'success', message: 'Dados atualizados com sucesso.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof ApiClientError ? err.message : 'Erro ao salvar alterações.',
      });
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleStatusChange(nextStatus: RequestStatus) {
    if (!token) return;
    setUpdatingStatus(true);
    setFeedback(null);

    try {
      const res = await apiFetch<{ request: AdminRequest }>(
        `/api/admin/requests/${requestId}/status`,
        {
          method: 'PATCH',
          token,
          body: { status: nextStatus },
        },
      );
      setRequest(res.request);
      setFeedback({
        type: 'success',
        message: `Status alterado para ${STATUS_LABELS[res.request.status]}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof ApiClientError ? err.message : 'Erro ao alterar status.',
      });
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleOpenDocument(documentId: string) {
    if (!token) return;
    setFeedback(null);
    try {
      const res = await apiFetch<SignedUrlResponse>(
        `/api/admin/requests/${requestId}/documents/${documentId}/url`,
        { token },
      );
      window.open(res.url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof ApiClientError ? err.message : 'Erro ao obter link do documento.',
      });
    }
  }

  async function handleDeleteDocument(documentId: string) {
    if (!token) return;
    setFeedback(null);
    try {
      await apiFetch(`/api/admin/requests/${requestId}/documents/${documentId}`, {
        method: 'DELETE',
        token,
      });
      setDocuments((prev) => prev.filter((doc) => doc.id !== documentId));
      setFeedback({ type: 'success', message: 'Documento removido.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof ApiClientError ? err.message : 'Erro ao remover documento.',
      });
    }
  }

  async function handleAddDocuments(event: React.ChangeEvent<HTMLInputElement>) {
    if (!token) return;
    const selected = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (selected.length === 0) return;

    setUploadingDocs(true);
    setFeedback(null);
    try {
      const formData = new FormData();
      for (const file of selected) {
        formData.append('documents', file);
      }
      const res = await apiFetch<{ documents: DocumentItem[] }>(
        `/api/admin/requests/${requestId}/documents`,
        {
          method: 'POST',
          token,
          body: formData,
        },
      );
      setDocuments((prev) => [...prev, ...res.documents]);
      setFeedback({ type: 'success', message: 'Documento(s) adicionado(s) com sucesso.' });
    } catch (err) {
      setFeedback({
        type: 'error',
        message: err instanceof ApiClientError ? err.message : 'Erro ao enviar documento(s).',
      });
    } finally {
      setUploadingDocs(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/admin" className="text-sm font-medium text-blue-600 hover:underline">
            ← Voltar para listagem
          </Link>
          <h1 className="mt-1 font-mono text-2xl font-bold text-slate-900">
            {request.protocolCode}
          </h1>
        </div>
        <StatusBadge status={request.status} />
      </div>

      {feedback && (
        <div
          className={`rounded-lg border p-3 text-sm ${
            feedback.type === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
              : 'border-rose-200 bg-rose-50 text-rose-800'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {/* Transição de Status */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">Alterar Status</h2>
        {request.allowedNextStatuses.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">
            Esta solicitação está em um estado final ({STATUS_LABELS[request.status]}) e não permite novas transições.
          </p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-3">
            {request.allowedNextStatuses.map((next) => (
              <button
                key={next}
                type="button"
                disabled={updatingStatus}
                onClick={() => void handleStatusChange(next)}
                className={`rounded-lg px-4 py-2 text-sm font-semibold text-white disabled:opacity-60 ${
                  next === 'CANCELLED'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : next === 'APPROVED'
                      ? 'bg-emerald-600 hover:bg-emerald-700'
                      : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                Mover para {STATUS_LABELS[next]}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Edição de Dados */}
      <form
        onSubmit={handleSaveEdit}
        className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="text-base font-semibold text-slate-900">Dados da Solicitação</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">Nome</label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">E-mail</label>
            <input
              type="email"
              required
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Telefone</label>
          <input
            type="tel"
            required
            value={customerPhone}
            onChange={(e) => setCustomerPhone(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Descrição</label>
          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="text-xs text-slate-500">
            Criada em {new Date(request.createdAt).toLocaleString('pt-BR')}
          </span>
          <button
            type="submit"
            disabled={savingEdit}
            className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
          >
            {savingEdit ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </div>
      </form>

      {/* Documentos */}
      <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-slate-900">
            Documentos ({documents.length}/5)
          </h2>

          {documents.length < 5 && (
            <label className="cursor-pointer rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
              {uploadingDocs ? 'Enviando...' : 'Adicionar documento'}
              <input
                type="file"
                multiple
                disabled={uploadingDocs}
                accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
                onChange={handleAddDocuments}
                className="hidden"
              />
            </label>
          )}
        </div>

        {documents.length === 0 ? (
          <p className="text-sm text-slate-500">Nenhum documento anexado.</p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {documents.map((doc) => (
              <li key={doc.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium text-slate-900">{doc.originalName}</p>
                  <p className="text-xs text-slate-500">
                    {doc.mimeType} • {(doc.size / 1024).toFixed(1)} KB • Provider: {doc.storageProvider}
                  </p>
                </div>
                <div className="flex gap-3 text-xs font-medium">
                  <button
                    type="button"
                    onClick={() => void handleOpenDocument(doc.id)}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    Visualizar (URL temporária)
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDeleteDocument(doc.id)}
                    className="text-rose-600 hover:text-rose-800"
                  >
                    Remover
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
