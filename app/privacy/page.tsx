import React from 'react';
import { Navbar } from '@/components/layout/navbar';

export const metadata = {
  title: 'Política de Privacidade | TelaBahia',
  description: 'Saiba como o TelaBahia protege seus dados e sua privacidade em Itabuna e em todo o mundo.',
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#050505] pt-32 pb-20 px-4">
      <div className="max-w-3xl mx-auto prose prose-invert">
        <h1 className="text-4xl font-black uppercase tracking-tighter text-[#FF6B00] mb-8">Política de Privacidade</h1>
        
        <section className="space-y-6 text-gray-400">
          <p className="text-sm font-bold uppercase tracking-widest text-gray-500">Última atualização: 2 de Maio de 2026</p>
          
          <div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-4">1. Coleta de Informações</h2>
            <p>
              O TelaBahia coleta informações básicas para proporcionar a melhor experiência de streaming em Itabuna e região. Isso inclui seu nome de usuário, e-mail e dados de interação quando você assiste a transmissões de futebol, filmes ou utiliza nosso chat.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-4">2. Uso de Dados</h2>
            <p>
              Seus dados são utilizados exclusivamente para:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>Personalizar sua experiência no feed de transmissões.</li>
              <li>Garantir a segurança do chat e moderar conteúdos impróprios.</li>
              <li>Melhorar a qualidade técnica das lives baseadas na localização (Bahia).</li>
            </ul>
          </div>

          <div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-4">3. Transmissão e Imagem</h2>
            <p>
              Ao iniciar uma transmissão (Live), você está ciente de que sua imagem e voz serão transmitidas em tempo real. O TelaBahia não grava essas transmissões permanentemente em seus servidores públicos, a menos que solicitado pelo usuário para clips ou VODs.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-4">4. Cookies</h2>
            <p>
              Utilizamos cookies para manter você conectado e lembrar suas preferências de volume e tema no reprodutor de vídeo.
            </p>
          </div>

          <div className="pt-10 border-t border-white/5">
            <p className="text-xs italic">
              Dúvidas sobre sua privacidade? Entre em contato pelo suporte@telabahia.com.br
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
