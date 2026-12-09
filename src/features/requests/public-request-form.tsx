'use client';

import Link from 'next/link';
import { useState } from 'react';
import { StatusBadge } from '@/components/ui/status-badge';
import {
  MAX_FILES_PER_REQUEST,
  type RejectedFileInfo,
  validateSelectedFiles,
} from '@/features/documents/file-validation';
import { ApiClientError, apiFetch } from '@/lib/api/client';
import type { CreateRequestResponse } from '@/lib/api/types';

export function PublicRequestForm() {
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [description, setDescription] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [rejectedFiles, setRejectedFiles] = useState<RejectedFileInfo[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [errorDetails, setErrorDetails] = useState<string[]>([]);
  const [created, setCreated] = useState<CreateRequestResponse | null>(null);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? []);
    event.target.value = '';
    if (selected.length === 0) return;

    const { accepted, rejected } = validateSelectedFiles(files, selected);
    if (accepted.length > 0) {
      setFiles((prev) => [...prev, ...accepted]);
    }
    setRejectedFiles(rejected);
  }

  function removeFile(index: number) {
    setFiles((prev) => prev.filter((_, i) => i !== index));
    setRejectedFiles([]);
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    setErrorDetails([]);

    try {
      const formData = new FormData();
      formData.append('customerName', customerName);
      formData.append('customerEmail', customerEmail);
      formData.append('customerPhone', customerPhone);
      formData.append('description', description);
      for (const file of files) {
        formData.append('documents', file);
      }

      const response = await apiFetch<CreateRequestResponse>('/api/requests', {
        method: 'POST',
        body: formData,
      });

      setCreated(response);
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      setDescription('');
      setFiles([]);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMessage(err.message);
        if (err.details) {
          setErrorDetails(err.details.map((d) => (d.path ? `${d.path}: ${d.message}` : d.message)));
        }
      } else {
        setErrorMessage('Não foi possível enviar a solicitação. Tente novamente.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  if (created) {
    const lookupHref = `/consulta?protocolo=${encodeURIComponent(created.request.protocolCode)}&token=${encodeURIComponent(created.lookupToken)}`;
    return (
      <div className="rounded-xl border border-emerald-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900">
            Solicitação registrada com sucesso
          </h2>
          <StatusBadge status={created.request.status} />
        </div>

        <p className="mb-4 text-sm text-slate-600">
          Guarde o código de protocolo e o token de consulta abaixo. O token é exibido apenas uma vez e será necessário para acompanhar o andamento.
        </p>

        <div className="mb-6 grid gap-3 rounded-lg bg-slate-50 p-4 text-sm">
          <div>
            <span className="font-medium text-slate-600">Protocolo: </span>
            <code className="rounded bg-slate-200 px-2 py-0.5 font-mono font-semibold text-slate-900">
              {created.request.protocolCode}
            </code>
          </div>
          <div>
            <span className="font-medium text-slate-600">Token de consulta: </span>
            <code className="break-all rounded bg-amber-100 px-2 py-0.5 font-mono font-semibold text-amber-900">
              {created.lookupToken}
            </code>
          </div>
          <div>
            <span className="font-medium text-slate-600">Documentos anexados: </span>
            <span>{created.documents.length}</span>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href={lookupHref}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Consultar status agora
          </Link>
          <button
            type="button"
            onClick={() => setCreated(null)}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Criar nova solicitação
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      {errorMessage && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          <p className="font-medium">{errorMessage}</p>
          {errorDetails.length > 0 && (
            <ul className="mt-2 list-inside list-disc space-y-1 text-xs">
              {errorDetails.map((detail, idx) => (
                <li key={idx}>{detail}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="customerName" className="mb-1 block text-sm font-medium text-slate-700">
            Nome completo *
          </label>
          <input
            id="customerName"
            type="text"
            required
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            placeholder="Ex: João Silva"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="customerEmail" className="mb-1 block text-sm font-medium text-slate-700">
            E-mail *
          </label>
          <input
            id="customerEmail"
            type="email"
            required
            value={customerEmail}
            onChange={(e) => setCustomerEmail(e.target.value)}
            placeholder="joao@empresa.com"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="customerPhone" className="mb-1 block text-sm font-medium text-slate-700">
          Telefone *
        </label>
        <input
          id="customerPhone"
          type="tel"
          required
          value={customerPhone}
          onChange={(e) => setCustomerPhone(e.target.value)}
          placeholder="(11) 99999-8888"
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="description" className="mb-1 block text-sm font-medium text-slate-700">
          Descrição da necessidade *
        </label>
        <textarea
          id="description"
          required
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Descreva os equipamentos necessários, área da obra, altura de escoramento e prazo estimado..."
          className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="documents" className="mb-1 block text-sm font-medium text-slate-700">
          Documentos anexos (opcional — até 5 arquivos: PDF, PNG ou JPEG, máx. 10 MB cada)
        </label>
        <input
          id="documents"
          type="file"
          multiple
          accept=".pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg"
          onChange={handleFileChange}
          disabled={files.length >= MAX_FILES_PER_REQUEST}
          className="block w-full text-sm text-slate-600 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-100 file:px-4 file:py-2 file:text-sm file:font-medium file:text-slate-700 hover:file:bg-slate-200"
        />

        {rejectedFiles.length > 0 && (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <p className="font-medium">Alguns arquivos foram rejeitados:</p>
            <ul className="mt-1 list-inside list-disc space-y-0.5">
              {rejectedFiles.map((item, idx) => (
                <li key={`${item.name}-${idx}`}>
                  <strong>{item.name}</strong>: {item.reason}
                </li>
              ))}
            </ul>
          </div>
        )}

        {files.length > 0 && (
          <ul className="mt-3 space-y-2">
            {files.map((file, idx) => (
              <li
                key={`${file.name}-${idx}`}
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
              >
                <span className="truncate font-medium text-slate-700">
                  {file.name} ({(file.size / 1024).toFixed(1)} KB)
                </span>
                <button
                  type="button"
                  onClick={() => removeFile(idx)}
                  className="ml-3 text-rose-600 hover:text-rose-800"
                >
                  Remover
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 sm:w-auto"
      >
        {submitting ? 'Enviando solicitação...' : 'Enviar Solicitação'}
      </button>
    </form>
  );
}
