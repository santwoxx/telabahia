'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { Navbar } from '@/components/layout/navbar';
import { motion } from 'motion/react';
import { LogIn, UserPlus, Github, Mail, ShieldCheck } from 'lucide-react';

export default function AuthPage() {
  const { user, login, loginAnonymously, loginWithEmail, registerWithEmail, loading } = useAuth();
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [region, setRegion] = useState('Itabuna');
  const [error, setError] = useState<string | null>(null);

  const regions = [
    'Itabuna',
    'Salvador',
    'Feira de Santana',
    'Vitória da Conquista',
    'Camaçari',
    'Juazeiro',
    'Lauro de Freitas',
    'Ilhéus',
    'Jequié',
    'Teixeira de Freitas',
    'Outra'
  ];
  const [authLoading, setAuthLoading] = useState(false);

  if (user) {
    router.push('/');
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAuthLoading(true);

    try {
      if (isLogin) {
        await loginWithEmail(email, password);
      } else {
        if (!name.trim()) throw new Error("Nome é obrigatório");
        await registerWithEmail(email, password, name, region);
      }
      router.push('/');
    } catch (err: any) {
      console.error(err);
      setError(err.message === "Firebase: Error (auth/invalid-credential)." ? "E-mail ou senha inválidos." : err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#050505] flex flex-col">
      
      <div className="flex-1 flex items-center justify-center p-4 pt-20">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 -left-20 w-96 h-96 bg-[#004595] blur-[120px] opacity-10 rounded-full" />
          <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-[#FF6B00] blur-[120px] opacity-10 rounded-full" />
        </div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md bg-[#0a0a0a] border border-white/5 rounded-3xl p-8 md:p-10 shadow-2xl relative z-10 overflow-hidden backdrop-blur-sm"
        >
          {/* Header Branding */}
          <div className="text-center space-y-6 mb-10">
            <img 
              src="https://i.ibb.co/tpk3GHjF/telabahia-1.png" 
              alt="TelaBahia" 
              className="h-16 md:h-20 w-auto mx-auto object-contain"
            />
            <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.2em]">
              {isLogin ? 'Bem-vindo de volta' : 'Faça parte da rede'}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-3 bg-red-600/10 border border-red-600/50 rounded text-red-600 text-xs text-center font-bold">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Nome Completo</label>
                  <input 
                    type="text" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-white/10 rounded px-4 py-3 text-sm focus:outline-none focus:border-[#004595] transition"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Sua Região (Bahia)</label>
                  <select 
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full bg-[#0a0a0a] border border-white/10 rounded px-4 py-3 text-sm focus:outline-none focus:border-[#004595] transition appearance-none cursor-pointer"
                  >
                    {regions.map(r => (
                      <option key={r} value={r} className="bg-[#0a0a0a]">{r}</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">E-mail</label>
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#0a0a0a] border border-white/10 rounded px-4 py-3 text-sm focus:outline-none focus:border-[#004595] transition"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest ml-1">Senha</label>
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0a0a0a] border border-white/10 rounded px-4 py-3 text-sm focus:outline-none focus:border-[#FF6B00] transition"
                required
              />
            </div>

            <button 
              disabled={authLoading}
              type="submit"
              className="w-full bg-[#FF6B00] text-white py-4 rounded-xl font-black uppercase text-sm hover:bg-[#e66000] transition shadow-lg disabled:opacity-50"
            >
              {authLoading ? 'PROCESSANDO...' : (isLogin ? 'ENTRAR' : 'REGISTRAR')}
            </button>
          </form>

          <div className="relative py-8 flex items-center">
            <div className="flex-grow border-t border-white/5"></div>
            <span className="flex-shrink mx-4 text-[10px] text-gray-700 uppercase tracking-[0.2em] font-bold">OU</span>
            <div className="flex-grow border-t border-white/5"></div>
          </div>

          <button 
            onClick={login}
            className="w-full bg-white text-black py-4 rounded-xl font-black flex items-center justify-center gap-3 hover:bg-gray-100 transition shadow-lg active:scale-95 mb-3"
          >
            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
            Acesso com Google
          </button>

          <button 
            onClick={loginAnonymously}
            className="w-full bg-white/5 border border-white/10 text-white py-4 rounded-xl font-black flex items-center justify-center gap-3 hover:bg-white/10 transition active:scale-95"
          >
            Entrar como Visitante
          </button>

          <div className="mt-8 pt-6 border-t border-white/5 text-center">
            <button 
              onClick={() => setIsLogin(!isLogin)}
              className="text-xs font-bold text-gray-500 hover:text-white transition flex items-center gap-2 mx-auto"
            >
              {isLogin ? (
                <>
                  <UserPlus className="w-3 h-3" />
                  Novo no TelaBahia? <span className="text-[#FF6B00]">Criar conta</span>
                </>
              ) : (
                <>
                  <LogIn className="w-3 h-3" />
                  Já tem conta? <span className="text-[#FF6B00]">Fazer login</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-8 flex items-center justify-center gap-2 text-[10px] text-gray-600 font-bold uppercase tracking-widest">
            <ShieldCheck className="w-3 h-3 text-green-500" />
            Conexão Criptografada
          </div>
        </motion.div>
      </div>
    </main>
  );
}
