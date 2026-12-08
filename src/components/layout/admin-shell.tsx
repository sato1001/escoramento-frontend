'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Header } from '@/components/layout/header';
import { AdminLoginForm } from '@/features/auth/admin-login-form';
import { clearAdminToken, getAdminToken } from '@/features/auth/auth-storage';
import { ApiClientError, apiFetch } from '@/lib/api/client';
import type { AdminMeResponse } from '@/lib/api/types';

interface AdminAuthContextValue {
  token: string;
  adminEmail: string;
  logout: () => void;
  handleUnauthorized: () => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth deve ser usado dentro de AdminShell.');
  }
  return ctx;
}

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', exact: true },
  { href: '/admin/requests', label: 'Solicitações', exact: false },
];

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [token, setToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [checking, setChecking] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleUnauthorized = useCallback(() => {
    clearAdminToken();
    setToken(null);
    setAdminEmail('');
  }, []);

  const verifySession = useCallback(async (storedToken: string) => {
    setChecking(true);
    try {
      const res = await apiFetch<AdminMeResponse>('/api/admin/auth/me', {
        token: storedToken,
      });
      setToken(storedToken);
      setAdminEmail(res.admin.email);
    } catch (err) {
      if (err instanceof ApiClientError && err.status === 401) {
        clearAdminToken();
        setToken(null);
        setAdminEmail('');
      } else {
        // Em caso de falha temporária de rede, mantém token para tentativa nas telas
        setToken(storedToken);
      }
    } finally {
      setChecking(false);
    }
  }, []);

  useEffect(() => {
    const stored = getAdminToken();
    if (!stored) {
      setChecking(false);
      return;
    }
    void verifySession(stored);
  }, [verifySession]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-500">Verificando sessão administrativa...</p>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="flex min-h-screen flex-col bg-slate-50">
        <Header />
        <main className="flex flex-1 flex-col items-center justify-center px-4 py-12">
          <div className="w-full max-w-md">
            <AdminLoginForm
              onSuccess={() => {
                const newToken = getAdminToken();
                if (newToken) {
                  void verifySession(newToken);
                }
              }}
            />
          </div>
        </main>
      </div>
    );
  }

  function isActive(href: string, exact: boolean): boolean {
    if (exact) {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <AdminAuthContext.Provider
      value={{
        token,
        adminEmail,
        logout: handleUnauthorized,
        handleUnauthorized,
      }}
    >
      <div className="flex min-h-screen bg-slate-100">
        {/* Sidebar Desktop */}
        <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-900 text-slate-100 md:flex">
          <div className="border-b border-slate-800 px-6 py-5">
            <Link href="/admin" className="text-lg font-bold tracking-tight text-white">
              Escoramento<span className="text-blue-400">.com</span>
            </Link>
            <p className="mt-0.5 text-xs text-slate-400">Painel Administrativo</p>
          </div>

          <nav className="flex-1 space-y-1 px-3 py-4">
            {NAV_ITEMS.map((item) => {
              const active = isActive(item.href, item.exact);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-slate-800 px-4 py-4">
            <Link
              href="/"
              className="block rounded-lg px-3 py-2 text-xs font-medium text-slate-400 hover:bg-slate-800 hover:text-white"
            >
              ← Área Pública
            </Link>
          </div>
        </aside>

        {/* Área Principal */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Header Administrativo */}
          <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3.5 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 md:hidden"
              >
                Menu
              </button>
              <span className="text-sm font-semibold text-slate-800">
                Gestão de Solicitações
              </span>
            </div>

            <div className="flex items-center gap-4">
              {adminEmail && (
                <span className="hidden text-xs text-slate-500 sm:inline">{adminEmail}</span>
              )}
              <button
                type="button"
                onClick={handleUnauthorized}
                className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
              >
                Sair
              </button>
            </div>
          </header>

          {/* Menu Mobile */}
          {mobileMenuOpen && (
            <nav className="border-b border-slate-200 bg-slate-900 px-4 py-3 text-slate-100 md:hidden">
              <div className="flex flex-col space-y-1">
                {NAV_ITEMS.map((item) => {
                  const active = isActive(item.href, item.exact);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`rounded-lg px-3 py-2 text-sm font-medium ${
                        active ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <Link
                  href="/"
                  className="rounded-lg px-3 py-2 text-xs text-slate-400 hover:bg-slate-800"
                >
                  ← Área Pública
                </Link>
              </div>
            </nav>
          )}

          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <div className="mx-auto max-w-6xl">{children}</div>
          </main>
        </div>
      </div>
    </AdminAuthContext.Provider>
  );
}
