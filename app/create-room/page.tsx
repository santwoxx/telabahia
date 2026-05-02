'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/navbar';
import { useAuth } from '@/hooks/use-auth';
import { createRoom } from '@/lib/room-service';
import { Tv, Lock, Globe } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function CreateRoomPage() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);
  const [creating, setCreating] = useState(false);

  if (loading) return null;
  if (!user || (!profile?.canStream && !profile?.isAdmin)) {
    router.push('/');
    return null;
  }

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !user || !profile) return;

    console.log("Attempting to create room for User UID:", user.uid);
    setCreating(true);
    
    try {
      const roomId = await createRoom(
        user.uid,
        title,
        description,
        5, // default maxUsers
        profile
      );

      router.push(`/room/${roomId}`);
    } catch (error) {
      console.error("Error creating room in page component:", error);
      alert("Erro ao criar sala. Verifique suas permissões.");
      setCreating(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#050505]">
      <div className="pt-32 px-4 flex justify-center pb-20">
        <div className="w-full max-w-xl bg-[#0a0a0a] p-8 rounded-2xl border border-white/5 shadow-2xl backdrop-blur-xl">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-14 h-14 bg-[#FF6B00] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(255,107,0,0.3)]">
              <Tv className="w-7 h-7 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black uppercase tracking-tighter">Configurar Live</h1>
              <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Defina os detalhes da sua sala</p>
            </div>
          </div>

          <form onSubmit={handleCreate} className="space-y-6">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Título da Transmissão</label>
              <input 
                type="text" 
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Noite de Games!"
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-4 focus:outline-none focus:border-[#FF6B00] transition placeholder:text-gray-700"
                required
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Descrição (opcional)</label>
              <textarea 
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Sobre o que vamos conversar hoje?"
                className="w-full bg-white/[0.03] border border-white/10 rounded-lg p-4 h-32 focus:outline-none focus:border-[#FF6B00] transition placeholder:text-gray-700 resize-none"
              />
            </div>

            <div className="flex items-center justify-between p-5 bg-white/[0.02] rounded-xl border border-white/5">
              <div className="flex items-center gap-3">
                <div className={cn("p-2 rounded-lg", isPrivate ? "bg-red-500/10 text-red-500" : "bg-green-500/10 text-green-500")}>
                  {isPrivate ? <Lock className="w-5 h-5" /> : <Globe className="w-5 h-5" />}
                </div>
                <div>
                  <p className="text-xs font-black uppercase tracking-tight">{isPrivate ? 'Acesso Restrito' : 'Visualização Pública'}</p>
                  <p className="text-[10px] text-gray-600 font-medium">
                    {isPrivate ? 'Somente convidados' : 'Todos podem assistir'}
                  </p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => setIsPrivate(!isPrivate)}
                className={cn(
                  "w-12 h-6 rounded-full transition-all relative",
                  isPrivate ? 'bg-red-600' : 'bg-gray-700'
                )}
              >
                <div className={cn(
                  "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                  isPrivate ? 'left-7' : 'left-1'
                )} />
              </button>
            </div>

            <button 
              disabled={creating}
              type="submit"
              className="w-full bg-[#FF6B00] text-white font-black py-4 rounded-xl hover:bg-[#e66000] transition shadow-lg shadow-orange-900/20 active:scale-95 duration-200 uppercase tracking-widest text-xs disabled:opacity-50"
            >
              {creating ? 'PROCESSANDO...' : 'INICIAR AGORA'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
