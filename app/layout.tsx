import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { AuthProvider } from '@/hooks/use-auth';
import { PageTransition } from '@/components/layout/page-transition';

import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: {
    default: 'TelaBahia | Streaming de Futebol e Filmes em Itabuna',
    template: '%s | TelaBahia'
  },
  description: 'Assista futebol ao vivo (Flamengo, Bahia, Vitória), filmes, séries e transmissões exclusivas de Itabuna e região. A maior plataforma de streaming da Bahia com a menor latência.',
  keywords: [
    'streaming itabuna', 
    'bahia tv online', 
    'futebol ao vivo itabuna', 
    'assistir flamengo ao vivo',
    'flamengo gratis online',
    'futebol da bahia ao vivo',
    'filmes em itabuna', 
    'transmissao futebol bahia', 
    'itabuna entretenimento', 
    'cinelive bahia',
    'grapiuna streaming'
  ],
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'TelaBahia',
  },
  formatDetection: {
    telephone: false,
  },
  authors: [{ name: 'TelaBahia' }],
  robots: 'index, follow',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=0',
  themeColor: '#050505',
  openGraph: {
    title: 'TelaBahia | O Melhor de Itabuna em Streaming',
    description: 'Acompanhe futebol, filmes e entretenimento local com a galera de Itabuna. Transmissões em tempo real com baixo delay.',
    type: 'website',
    url: 'https://telabahia.com.br',
    siteName: 'TelaBahia',
    images: [
      {
        url: 'https://i.ibb.co/tpk3GHjF/telabahia-1.png',
        width: 1200,
        height: 630,
        alt: 'TelaBahia Preview',
      },
    ],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR" className={`${inter.variable}`}>
      <body suppressHydrationWarning className="bg-[#050505] text-white min-h-screen font-sans flex flex-col">
        <AuthProvider>
          <PageTransition>
            <Navbar />
            <div className="flex-1">
              {children}
            </div>
            <Footer />
          </PageTransition>
        </AuthProvider>
      </body>
    </html>
  );
}
