'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { collection, query, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { deleteRoom } from '@/lib/room-service';
import { Navbar } from '@/components/layout/navbar';
import { Shield, Tv, Check, X, Search } from 'lucide-react';
import { cn } from '@/lib/utils';

import { getRegionFlag } from '@/lib/regions';
import Image from 'next/image';

export default function AdminPage() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<any[]>([]);
  const [rooms, setRooms] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [tab, setTab] = useState<'users' | 'rooms'>('users');

  useEffect(() => {
    if (loading) return;
    if (!profile?.isAdmin) {
      router.push('/');
      return;
    }

    const unsubUsers = onSnapshot(query(collection(db, 'users')), (snapshot) => {
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubRooms = onSnapshot(query(collection(db, 'rooms')), (snapshot) => {
      setRooms(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    return () => {
      unsubUsers();
      unsubRooms();
    };
  }, [profile, loading, router]);

  const togglePermission = async (userId: string, field: string, currentValue: boolean) => {
    const actionLabel = field === 'canStream' ? (currentValue ? 'Remover Permissão de Stream' : 'Permitir Stream') : 'Alterar Permissão';
    if (confirm(`Deseja realmente ${actionLabel.toLowerCase()}?`)) {
      try {
        await updateDoc(doc(db, 'users', userId), { 
          [field]: !currentValue,
          updatedAt: new Date().toISOString()
        });
      } catch (error) {
        console.error("Error updating permission:", error);
      }
    }
  };

  const terminateRoom = async (roomId: string) => {
    if (confirm("Tem certeza que deseja DELETAR esta transmissão imediatamente?")) {
      try {
        await updateDoc(doc(db, 'rooms', roomId), { 
          isLive: false,
          endedAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          deletedByAdmin: true
        });
      } catch (err) {
        console.error("Error terminating room:", err);
      }
    }
  };

  const deleteRoomPermanently = async (roomId: string) => {
    if (confirm("TEM CERTEZA ABSOLUTA? Esta ação irá DELETAR PERMANENTEMENTE a transmissão do banco de dados e não pode ser desfeita.")) {
      try {
        console.log("Iniciando exclusão da sala no Firestore:", roomId);
        await deleteRoom(roomId);
        alert("Transmissão deletada com sucesso!");
      } catch (err: any) {
        console.error("ERRO CRÍTICO AO DELETAR:", err);
        const errorMsg = err instanceof Error ? err.message : (typeof err === 'string' ? err : 'Erro desconhecido');
        alert(`FALHA NA EXCLUSÃO: ${errorMsg}\n\nIsso geralmente acontece por falta de permissão no Firebase. Certifique-se de que as REGRAS DO CLOUD FIRESTORE foram atualizadas no seu Console Firebase.`);
      }
    }
  };

  const clearAllRooms = async () => {
    if (confirm("Deseja deletar TODAS as transmissões mostradas nesta aba?")) {
      const liveOnly = confirm("Deseja deletar APENAS as transmissões que NÃO estão ao vivo? (Recomendado)");
      try {
        const roomsToDelete = liveOnly ? filteredRooms.filter(r => !r.isLive) : filteredRooms;
        
        if (roomsToDelete.length === 0) {
          alert("Nenhuma sala encontrada para os critérios selecionados.");
          return;
        }

        if (confirm(`Serão deletadas ${roomsToDelete.length} salas. Confirmar?`)) {
          let count = 0;
          for (const r of roomsToDelete) {
            await deleteRoom(r.id);
            count++;
          }
          alert(`Limpeza concluída! ${count} salas removidas.`);
        }
      } catch (err: any) {
        console.error("Erro na limpeza em massa:", err);
        alert("Erro durante a limpeza: " + (err.message || 'Erro desconhecido'));
      }
    }
  };

  const banUser = async (userId: string, banned: boolean) => {
    if (confirm(banned ? "Deseja desbanir este usuário?" : "Tem certeza que deseja BANIR este usuário?")) {
      try {
        await updateDoc(doc(db, 'users', userId), { 
          banned: !banned,
          updatedAt: new Date().toISOString()
        });
      } catch (err) {
        console.error("Error banning user:", err);
      }
    }
  };

  if (loading || !profile?.isAdmin) return null;

  const filteredUsers = users.filter(u => 
    u.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    u.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredRooms = rooms.filter(r => 
    r.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.streamerName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-[#050505] pt-24 px-4 md:px-12">
      
      <div className="max-w-7xl mx-auto space-y-8 pb-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="flex-none bg-[#0a0a0a] p-4 rounded-2xl border border-white/5 shadow-2xl">
              <img 
                src="https://i.ibb.co/tpk3GHjF/telabahia-1.png" 
                alt="TelaBahia" 
                className="h-10 w-auto object-contain"
              />
            </div>
            <div>
              <h1 className="text-3xl font-black uppercase tracking-tighter leading-none">
                <span className="text-[#FF6B00]">PAINEL</span>
                <span className="text-white"> CONTROLE</span>
              </h1>
              <p className="text-gray-600 text-[10px] font-black uppercase tracking-widest mt-1">Administração Central</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 w-4 h-4 group-focus-within:text-[#FF6B00] transition-colors" />
              <input 
                type="text" 
                placeholder="Buscar usuário ou sala..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-gray-900/50 border border-white/5 rounded-lg px-10 py-3 text-sm focus:outline-none focus:border-[#FF6B00]/50 w-72 transition-all shadow-inner placeholder:text-gray-700"
              />
            </div>
          </div>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Usuários Totais', value: users.length, icon: Shield, color: 'text-blue-500' },
            { label: 'Salas Ativas', value: rooms.filter(r => r.isLive).length, icon: Tv, color: 'text-red-500' },
            { label: 'Membros Banidos', value: users.filter(u => u.banned).length, icon: X, color: 'text-orange-500' },
            { label: 'Inscritos Pro', value: users.filter(u => u.isPro).length, icon: Check, color: 'text-yellow-500' },
          ].map((stat, i) => (
            <div key={i} className="bg-[#111] border border-white/5 p-4 rounded-xl shadow-sm">
              <div className="flex items-center justify-between mb-2">
                <stat.icon className={cn("w-4 h-4", stat.color)} />
                <span className="text-[10px] font-black text-gray-600 uppercase">{stat.label}</span>
              </div>
              <div className="text-2xl font-black text-white">{stat.value}</div>
            </div>
          ))}
        </div>

        <div className="flex gap-4 border-b border-white/5">
          <button 
            onClick={() => setTab('users')}
            className={`px-8 py-4 text-xs font-black uppercase tracking-widest transition-all relative ${tab === 'users' ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
          >
            Usuários
            {tab === 'users' && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#FF6B00] shadow-[0_-4px_15px_rgba(255,107,0,0.5)]" />}
          </button>
          <button 
            onClick={() => setTab('rooms')}
            className={`px-8 py-4 text-xs font-black uppercase tracking-widest transition-all relative ${tab === 'rooms' ? 'text-white' : 'text-gray-500 hover:text-gray-300'}`}
          >
            Transmissões
            {tab === 'rooms' && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#004595] shadow-[0_-4px_10px_rgba(0,69,149,0.5)]" />}
          </button>
        </div>

        {tab === 'users' ? (
          <div className="bg-[#111] rounded-2xl border border-white/5 overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-black/60 text-[10px] uppercase tracking-widest text-gray-500 border-b border-white/5 font-black">
                    <th className="p-5">Informações do Membro</th>
                    <th className="p-5 text-center">Permissões de Acesso</th>
                    <th className="p-5 text-center">Nível Admin</th>
                    <th className="p-5 text-center">Ação Disciplinar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.03]">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-white/[0.01] transition-colors group">
                      <td className="p-5">
                        <div className="flex items-center gap-4">
                          <div className="relative">
                            <img 
                              src={u.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${u.id}`} 
                              className="w-12 h-12 rounded-xl object-cover border border-white/10" 
                              alt={u.displayName || "User"} 
                            />
                            {u.banned && (
                              <div className="absolute -top-1 -right-1 bg-red-600 rounded-full p-0.5 border-2 border-[#111]">
                                <X className="w-2 h-2 text-white" />
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-black text-gray-100">{u.displayName}</p>
                              {u.isAdmin && <span className="bg-[#FF6B00]/10 text-[#FF6B00] text-[8px] font-black uppercase px-1.5 py-0.5 rounded border border-[#FF6B00]/20">Admin</span>}
                              {u.banned && <span className="bg-red-600/10 text-red-500 text-[8px] font-black uppercase px-1.5 py-0.5 rounded border border-red-600/20">Banido</span>}
                              {u.isPro && !u.isAdmin && <span className="bg-yellow-600/10 text-yellow-500 text-[8px] font-black uppercase px-1.5 py-0.5 rounded border border-yellow-600/20">Pro</span>}
                            </div>
                            <p className="text-[10px] text-gray-600 font-mono">{u.id}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <p className="text-[10px] text-gray-600 truncate max-w-[150px]">{u.email}</p>
                              {u.region && (
                                <div className="flex items-center gap-1 bg-white/5 px-1.5 py-0.5 rounded border border-white/5">
                                  {getRegionFlag(u.region) && (
                                    <div className="relative w-3.5 h-2.5 overflow-hidden rounded-[1px]">
                                      <Image src={getRegionFlag(u.region)!} alt="Flag" fill className="object-cover" unoptimized />
                                    </div>
                                  )}
                                  <span className="text-[8px] text-gray-500 font-bold uppercase">{u.region}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="p-5">
                        <div className="flex items-center justify-center gap-3">
                          <button 
                            onClick={() => togglePermission(u.id, 'canStream', u.canStream)}
                            className={cn(
                              "text-[9px] px-4 py-2 rounded-lg font-black uppercase transition-all flex items-center gap-2 border", 
                              u.canStream ? "bg-red-600/10 text-red-500 border-red-600/20 hover:bg-red-600/20" : "bg-green-600/10 text-green-500 border-green-600/20 hover:bg-green-600/20"
                            )}
                          >
                            <Tv className="w-3 h-3" />
                            {u.canStream ? 'Cortar Stream' : 'Habilitar Stream'}
                          </button>
                          
                          <button 
                            onClick={() => togglePermission(u.id, 'isPro', u.isPro)}
                            className={cn(
                              "text-[9px] px-4 py-2 rounded-lg font-black uppercase transition-all border", 
                              u.isPro ? "bg-yellow-600/10 text-yellow-500 border-yellow-600/20 hover:bg-yellow-600/20" : "bg-white/5 text-gray-500 border-white/5 hover:bg-white/10"
                            )}
                          >
                            Pro Status
                          </button>
                        </div>
                      </td>
                      <td className="p-5 text-center">
                        <button 
                          onClick={() => togglePermission(u.id, 'isAdmin', u.isAdmin)}
                          className={cn(
                            "inline-flex items-center justify-center w-10 h-10 rounded-xl transition-all border",
                            u.isAdmin ? 'bg-[#FF6B00]/20 text-[#FF6B00] border-[#FF6B00]/20' : 'bg-gray-900/50 text-gray-700 border-white/5'
                          )}
                        >
                          {u.isAdmin ? <Shield className="w-5 h-5" /> : <Shield className="w-5 h-5 opacity-30" />}
                        </button>
                      </td>
                      <td className="p-5 text-center">
                        <button 
                          onClick={() => banUser(u.id, u.banned || false)}
                          className={cn(
                            "text-[10px] font-black uppercase px-5 py-2.5 rounded-xl transition-all shadow-lg active:scale-95", 
                            u.banned 
                              ? "bg-green-600 text-white hover:bg-green-700 shadow-green-900/20" 
                              : "bg-transparent border-2 border-red-600 text-red-600 hover:bg-red-600 hover:text-white shadow-red-900/10"
                          )}
                        >
                          {u.banned ? 'Desbanir Usuário' : 'BANIR USUÁRIO'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-black uppercase tracking-tighter text-white">Gerenciar Transmissões</h2>
              <button 
                onClick={clearAllRooms}
                className="bg-red-600/10 text-red-500 border border-red-600/20 px-4 py-2 rounded-lg text-[10px] font-black uppercase hover:bg-red-600 hover:text-white transition active:scale-95 flex items-center gap-2"
              >
                <Tv className="w-3 h-3" />
                Limpar Transmissões
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredRooms.map((r) => (
              <div key={r.id} className="bg-[#111] border border-white/5 rounded-2xl overflow-hidden group hover:border-white/10 transition-all duration-300 shadow-xl">
                <div className="aspect-video relative overflow-hidden bg-black">
                  <img 
                    src={r.thumbnail || 'https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?q=80&w=1000&auto=format&fit=crop'} 
                    className="w-full h-full object-cover opacity-40 group-hover:opacity-70 transition-all duration-500 group-hover:scale-105" 
                    alt={r.title}
                  />
                  {r.isLive && (
                    <div className="absolute top-4 left-4 bg-[#FF6B00] text-[10px] font-black px-3 py-1.5 rounded-lg shadow-xl animate-pulse flex items-center gap-1.5 border border-white/10 uppercase tracking-widest text-white">
                      <div className="w-1.5 h-1.5 bg-white rounded-full" />
                      LIVE
                    </div>
                  )}
                  <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md text-[9px] font-black px-2 py-1 rounded border border-white/10">
                    {r.viewersCount || 0} VIEWERS
                  </div>
                </div>
                <div className="p-6 space-y-5">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-base font-black text-gray-100 truncate flex-1">{r.title}</h3>
                      {r.relay ? (
                        <span className="text-[9px] bg-blue-600 text-white px-2 py-0.5 rounded font-black border border-blue-400/30">RELAY</span>
                      ) : (
                        <span className="text-[9px] bg-red-600/20 text-red-500 px-2 py-0.5 rounded font-black border border-red-600/30">MASTER</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-gray-600" />
                      <p className="text-[11px] text-gray-500 font-bold uppercase tracking-wide">ID: {r.id.substring(0, 8)}...</p>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <button 
                      onClick={() => router.push(`/room/${r.id}`)}
                      className="flex-1 bg-white/5 border border-white/10 py-3 rounded-xl text-[10px] font-black uppercase hover:bg-white/10 transition active:scale-95"
                    >
                      Ver
                    </button>
                    <button 
                      onClick={() => deleteRoomPermanently(r.id)}
                      className="flex-1 bg-red-600/20 text-red-500 border border-red-600/20 py-3 rounded-xl text-[10px] font-black uppercase hover:bg-red-600 hover:text-white transition active:scale-95"
                    >
                      Deletar
                    </button>
                    {r.isLive && (
                      <button 
                        onClick={() => terminateRoom(r.id)}
                        className="flex-1 bg-[#FF6B00] text-white py-3 rounded-xl text-[10px] font-black uppercase hover:bg-[#e66000] transition shadow-lg shadow-orange-900/20 active:scale-95"
                      >
                        Kick
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {filteredRooms.length === 0 && (
              <div className="col-span-full py-20 text-center bg-[#111] border border-dashed border-white/5 rounded-2xl">
                <Shield className="w-12 h-12 text-gray-800 mx-auto mb-4" />
                <p className="text-gray-500 font-black uppercase text-xs">Nenhuma sala encontrada</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  </main>
);
}
