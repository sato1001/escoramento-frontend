import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Escoramento.com — Solicitações de Locação',
  description: 'Portal de solicitações de locação de equipamentos e gestão interna.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">{children}</body>
    </html>
  );
}
