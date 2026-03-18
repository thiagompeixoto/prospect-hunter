import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { Sidebar } from '@/components/sidebar';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/sonner';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

const jetbrains = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
});

export const metadata: Metadata = {
  title: 'Prospect Hunter',
  description: 'AI-powered lead prospecting dashboard',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="dark">
      <body
        className={`${inter.variable} ${jetbrains.variable} font-sans antialiased`}
      >
        <Sidebar />
        <main className="min-h-screen pl-0 md:pl-64">
          <div className="mx-auto max-w-7xl p-4 pt-16 md:p-6 md:pt-6">
            <ErrorBoundary>{children}</ErrorBoundary>
          </div>
        </main>
        <Toaster />
      </body>
    </html>
  );
}
