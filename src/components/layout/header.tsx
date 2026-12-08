import Link from 'next/link';

export function Header() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <Link href="/" className="text-lg font-bold tracking-tight text-slate-900">
          Escoramento<span className="text-blue-600">.com</span>
        </Link>
        <nav className="flex items-center gap-5 text-sm font-medium text-slate-600">
          <Link href="/" className="hover:text-slate-900">
            Nova Solicitação
          </Link>
          <Link href="/consulta" className="hover:text-slate-900">
            Consultar Status
          </Link>
          <Link
            href="/admin"
            className="rounded-md bg-slate-900 px-3 py-1.5 text-white hover:bg-slate-800"
          >
            Área Admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
