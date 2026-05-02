import React from 'react';
import { Navbar } from '@/components/layout/navbar';

export const metadata = {
  title: 'Termos de Uso | TelaBahia',
  description: 'Regras de convivência e termos de serviço para a plataforma TelaBahia em Itabuna, Bahia.',
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#050505] pt-32 pb-20 px-4">
      <div className="max-w-3xl mx-auto prose prose-invert">
        <h1 className="text-4xl font-black uppercase tracking-tighter text-[#004595] mb-8">Termos de Uso</h1>
        
        <section className="space-y-6 text-gray-400">
          <p className="text-sm font-bold uppercase tracking-widest text-gray-500">Vigente a partir de: 2 de Maio de 2026</p>
          
          <div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-4">1. Aceitação dos Termos</h2>
            <p>
              Ao utilizar o TelaBahia, você concorda em cumprir estas regras. Nossa plataforma é focada no entretenimento da Bahia, incluindo futebol, filmes e cultura local de Itabuna.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-4">2. Conteúdo Proibido</h2>
            <p>
              É estritamente proibido transmitir ou compartilhar no chat:
            </p>
            <ul className="list-disc pl-6 space-y-2 mt-2">
              <li>Conteúdo de ódio, racismo ou qualquer forma de discriminação.</li>
              <li>Pirataria explícita de filmes que ainda estão nos cinemas.</li>
              <li>Imagens de violência ou conteúdo sexualmente explícito.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-4">3. Direitos de Transmissão</h2>
            <p>
              Os streamers são responsáveis por garantir que possuem os direitos para exibir o conteúdo (ex: jogos de futebol ou filmes independentes). O TelaBahia removerá imediatamente conteúdos que violem direitos autorais.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-4">4. Moderação</h2>
            <p>
              A administração reserva-se o direito de banir usuários ou encerrar transmissões que prejudiquem a integridade da comunidade de Itabuna e região.
            </p>
          </div>

          <div className="pt-10 border-t border-white/5">
            <p className="text-xs italic text-[#FF6B00]">
              O TelaBahia é um produto pensado para o povo baiano. Respeite para ser respeitado.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
