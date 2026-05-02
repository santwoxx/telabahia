import Link from 'next/link';

export function Footer() {
  return (
    <footer className="w-full bg-[#0a0a0a] border-t border-white/5 pt-12 pb-8 px-4 md:px-12 mt-20">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between gap-10">
        <div className="space-y-4 max-w-sm">
          <img 
            src="https://i.ibb.co/tpk3GHjF/telabahia-1.png" 
            alt="TelaBahia" 
            className="h-10 w-auto object-contain"
          />
          <p className="text-gray-500 text-xs font-medium leading-relaxed">
            O melhor do streaming baiano. Futebol, filmes, variedades e cultura direto de Itabuna para o mundo. Feito por baianos para baianos.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-8">
          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Conteúdo</h4>
            <ul className="space-y-2 text-xs font-bold text-gray-500 uppercase tracking-widest">
              <li><Link href="/" className="hover:text-[#FF6B00] transition">Explorar</Link></li>
              <li><Link href="/?category=futebol" className="hover:text-[#FF6B00] transition">Futebol Vivo</Link></li>
              <li><Link href="/?category=filmes" className="hover:text-[#FF6B00] transition">Cine Bahia</Link></li>
              <li><Link href="/?category=itabuna" className="hover:text-[#FF6B00] transition">Itabuna On</Link></li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Plataforma</h4>
            <ul className="space-y-2 text-xs font-bold text-gray-500 uppercase tracking-widest">
              <li><Link href="/auth" className="hover:text-[#FF6B00] transition">Entrar</Link></li>
              <li><Link href="/create-room" className="hover:text-[#FF6B00] transition">Criar Live</Link></li>
              <li><Link href="/admin" className="hover:text-[#FF6B00] transition">Admin</Link></li>
            </ul>
          </div>

          <div className="space-y-4 col-span-2 sm:col-span-1">
            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-white">Legal</h4>
            <ul className="space-y-2 text-xs font-bold text-gray-500 uppercase tracking-widest">
              <li><Link href="/privacy" className="hover:text-[#FF6B00] transition">Privacidade</Link></li>
              <li><Link href="/terms" className="hover:text-[#FF6B00] transition">Termos</Link></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto pt-12 mt-12 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
        <p className="text-[10px] font-black text-gray-600 uppercase tracking-[0.3em]">
          © 2026 TelaBahia - Itabuna, BA
        </p>
        <div className="flex gap-6">
          <span className="text-[9px] font-black text-gray-700 uppercase tracking-widest">Streaming em Tempo Real</span>
          <span className="text-[9px] font-black text-gray-700 uppercase tracking-widest">Tecnologia WebRTC</span>
        </div>
      </div>
    </footer>
  );
}
