'use client';

import React, { useEffect, useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/use-auth';
import { useWebRTC } from '@/hooks/use-webrtc';
import { db } from '@/lib/firebase';
import { doc, onSnapshot, updateDoc, arrayUnion, arrayRemove, serverTimestamp } from 'firebase/firestore';
import Image from 'next/image';
import { Navbar } from '@/components/layout/navbar';
import { cn } from '@/lib/utils';
import { Player } from '@/components/stream/player';
import { Chat } from '@/components/stream/chat';
import { MonetizationOverlay } from '@/components/stream/monetization-overlay';
import { endRoom, deleteRoom } from '@/lib/room-service';
import { Users, Share2, Heart, MessageSquare, ShieldAlert, Trash2, Edit2, Check, X } from 'lucide-react';
import { getRegionFlag } from '@/lib/regions';

export default function RoomPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user, profile, loading } = useAuth();
  const [room, setRoom] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  
  // Ban Protection
  useEffect(() => {
    if (profile?.banned) {
      alert("Você foi removido da sala pois sua conta foi suspensa.");
      router.push('/');
    }
  }, [profile?.banned, router]);

  // WebRTC
  const isStreamer = room?.streamerId === user?.uid;
  const { 
    localStream, 
    remoteStream, 
    connectionStatus, 
    error: webrtcError, 
    members,
    startStreaming,
    connectToStream,
    setQuality
  } = useWebRTC(id, isStreamer, user?.uid || '', !!profile);

  const myMember = members.find(m => m.uid === user?.uid);

  useEffect(() => {
    if (room && !isStreamer && user?.uid && room.viewersCount >= room.maxUsers) {
      // Find the best member to become a relay for a new child room
      // If I am that person (e.g. higher connectionQuality), I create the relay room
      const sortedMembers = [...members].sort((a, b) => (b.connectionQuality || 0) - (a.connectionQuality || 0));
      const myRank = sortedMembers.findIndex(m => m.uid === user.uid);
      
      // If I am in the top qualified members and there isn't already a relay room I should handle
      if (myRank === 0 && connectionStatus === 'connected' && !room.parentRoom) {
        // Logic to create a child room if needed could be triggered here
        // However, usually we want the system to just flow through the P2P tree.
        // If the user specifically wants "Create new room automatically", 
        // we can trigger createRelayRoom here.
      }
    }
  }, [room, members, user, connectionStatus, isStreamer]);

  useEffect(() => {
    // Update viewers count in Firestore based on active members
    if (isStreamer && members.length > 0) {
      updateDoc(doc(db, 'rooms', id), {
        viewersCount: members.length,
        updatedAt: serverTimestamp()
      }).catch(err => console.warn("Viewers count update failed:", err));
    }
  }, [members.length, isStreamer, id]);

  useEffect(() => {
    if (!id || !user || !profile) return;

    try {
      const unsubscribe = onSnapshot(doc(db, 'rooms', id), (snapshot) => {
        if (snapshot.exists()) {
          const data = snapshot.data();
          setRoom({ id: snapshot.id, ...data });
          
          if (!isEditing) {
            setEditTitle(data?.title || '');
            setEditDescription(data?.description || '');
          }

          // Redirect if room is no longer live and user is not streamer (or admin)
          if (data.isLive === false) {
            alert("A transmissão foi encerrada.");
            router.push('/');
            return;
          }

          // Check if private and not allowed
          if (data.isPrivate && 
              data.streamerId !== user?.uid && 
              !data.allowedUsers?.includes(user?.uid) &&
              !profile?.isAdmin) {
            router.push('/');
          }
        } else {
          router.push('/');
        }
      }, (err) => {
        console.warn("Room listener permission error:", err);
      });

      return () => unsubscribe();
    } catch (err) {
      console.error("Room listener setup error:", err);
    }
  }, [id, user, profile, router]);

  const handlePay = async () => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        isPro: true
      });
      alert("Parabéns! Você agora é PRO e não verá mais anúncios.");
    } catch (error) {
      console.error("Error upgrading to pro:", error);
    }
  };

  const handleUpdateInfo = async () => {
    if (!id || !editTitle.trim()) return;
    setIsUpdating(true);
    try {
      await updateDoc(doc(db, 'rooms', id), {
        title: editTitle,
        description: editDescription,
        updatedAt: serverTimestamp()
      });
      setIsEditing(false);
    } catch (error: any) {
      console.error("Error updating room info:", error);
      alert("Erro ao atualizar informações: " + (error.message || "Sem permissão"));
    } finally {
      setIsUpdating(false);
    }
  };

  if (loading || !room) return null;

  return (
    <main className="min-h-screen bg-[#050505] flex flex-col pt-16">
      
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden mx-auto w-full max-w-[1400px]">
        {/* Main Stream Area */}
        <div className="flex-1 flex flex-col p-4 md:p-6 overflow-y-auto scrollbar-hide">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#004595] shadow-lg flex-none ring-2 ring-[#004595]/20 relative">
              <img 
                src={room.streamerPhotoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${room.streamerId || 'default'}`} 
                alt={room.streamerName || "Streamer"}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[10px] font-black uppercase tracking-widest text-[#004595]">Canal Oficial</h2>
                    {getRegionFlag(room.streamerRegion) && (
                      <div className="flex items-center gap-1 bg-white/5 px-1.5 py-0.5 rounded border border-white/5">
                        <div className="relative w-3.5 h-2.5 overflow-hidden rounded-[1px]">
                          <Image src={getRegionFlag(room.streamerRegion) || 'https://i.ibb.co/tpk3GHjF/telabahia-1.png'} alt="Bahia" fill className="object-cover" unoptimized />
                        </div>
                        <span className="text-[8px] text-gray-500 font-bold uppercase">{room.streamerRegion}</span>
                      </div>
                    )}
              </div>
              <p className="text-xl font-black text-white leading-none uppercase tracking-tighter">
                {room.streamerName || "Usuário"}
              </p>
            </div>
          </div>

          <div className="relative rounded-lg overflow-hidden border border-white/10 bg-black aspect-video group">
            <Player 
              stream={isStreamer ? localStream : remoteStream} 
              isStreamer={isStreamer} 
              onQualityChange={setQuality}
            />
            {webrtcError && (
              <div className="absolute top-4 right-4 bg-red-600/90 text-white p-4 rounded-lg shadow-xl backdrop-blur-md text-sm border border-red-500 font-bold">
                {webrtcError}
              </div>
            )}
            <MonetizationOverlay 
              onPay={handlePay} 
              isPro={profile?.isPro || isStreamer} 
            />
          </div>

          <div className="mt-8 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-3 w-full group">
                  <span className="bg-[#FF6B00] text-[10px] px-2 py-0.5 font-black rounded uppercase tracking-widest shadow-[0_0_15px_rgba(255,107,0,0.4)] flex-none">Live</span>
                  {isEditing ? (
                    <div className="flex-1 flex gap-2">
                      <input 
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="flex-1 bg-white/10 border border-white/20 rounded px-3 py-1 text-white text-lg font-black uppercase tracking-tighter focus:outline-none focus:border-[#004595]"
                        autoFocus
                      />
                    </div>
                  ) : (
                    <div className="flex items-center gap-3">
                      <h1 className="text-2xl md:text-3xl font-black uppercase tracking-tighter leading-none text-white">{room.title}</h1>
                      {isStreamer && (
                        <button 
                          onClick={() => setIsEditing(true)}
                          className="p-2 bg-white/5 rounded-full md:opacity-0 md:group-hover:opacity-100 transition hover:bg-white/10"
                        >
                          <Edit2 className="w-4 h-4 text-gray-400" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-4 text-[10px] font-bold text-gray-400 uppercase tracking-[0.1em]">
                  <span className="text-[#004595] font-black">@{(room.streamerName || 'usuario').toLowerCase().replace(/\s+/g, '_')}</span>
                  <div className="flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded border border-white/5">
                    <Users className="w-3.5 h-3.5" />
                    <span>{room.viewersCount} ativos</span>
                  </div>
                  <div className={cn(
                    "flex items-center gap-1.5 px-2 py-1 rounded border",
                    connectionStatus === 'connected' ? "bg-green-600/10 text-green-400 border-green-600/20" : 
                    connectionStatus === 'connecting' ? "bg-yellow-600/10 text-yellow-400 border-yellow-600/20 animate-pulse" : 
                    "bg-[#FF6B00]/10 text-[#FF6B00] border-[#FF6B00]/20"
                  )}>
                    <div className={cn("w-1.5 h-1.5 rounded-full", connectionStatus === 'connected' ? "bg-green-500" : "bg-yellow-500")} />
                    {connectionStatus}
                  </div>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center gap-3">
                {isStreamer && connectionStatus === 'disconnected' && (
                  <button 
                    onClick={startStreaming}
                    className="flex items-center gap-2 bg-green-600 text-white px-6 py-2.5 rounded font-black uppercase text-xs hover:bg-green-700 transition shadow-lg shadow-green-900/20"
                  >
                    Iniciar Transmissão
                  </button>
                )}
                {(isStreamer || profile?.isAdmin) && (
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={async () => {
                        const msg = profile?.isAdmin && !isStreamer 
                          ? "Deseja ENCERRAR esta transmissão como ADMINISTRADOR?" 
                          : "Deseja encerrar a transmissão?";
                          
                        if (confirm(msg)) {
                          try {
                            await endRoom(id);
                            router.push('/');
                          } catch (err) {
                            console.error("Error closing room:", err);
                          }
                        }
                      }}
                      className={cn(
                        "flex items-center gap-2 px-5 py-2.5 rounded font-black uppercase text-xs transition border",
                        profile?.isAdmin && !isStreamer 
                          ? "bg-red-600/10 text-red-500 border-red-600/20 hover:bg-red-600/20"
                          : "bg-gray-500/10 text-gray-400 border-white/10 hover:bg-gray-500/20"
                      )}
                    >
                      {profile?.isAdmin && !isStreamer && <ShieldAlert className="w-4 h-4" />}
                      Encerrar
                    </button>

                    <button 
                      onClick={async () => {
                        if (confirm("ATENÇÃO: Você deseja APAGAR PERMANENTEMENTE esta transmissão? Esta ação não pode ser desfeita.")) {
                          try {
                            await deleteRoom(id);
                            router.push('/');
                          } catch (err) {
                            console.error("Error deleting room:", err);
                            alert("Erro ao apagar transmissão. Verifique permissões.");
                          }
                        }
                      }}
                      className="flex items-center gap-2 bg-[#FF6B00]/10 text-[#FF6B00] border border-[#FF6B00]/20 px-5 py-2.5 rounded font-black uppercase text-xs hover:bg-[#FF6B00]/20 transition"
                      title="Apagar permanentemente"
                    >
                      <Trash2 className="w-4 h-4" />
                      Apagar
                    </button>
                  </div>
                )}
                <button className="flex items-center gap-2 bg-[#004595] text-white px-6 py-2.5 rounded font-black uppercase text-xs hover:bg-[#003a7d] transition shadow-lg shadow-blue-900/40">
                  <Heart className="w-4 h-4 fill-current" />
                  Seguir
                </button>
                <button className="p-2.5 bg-white/5 rounded border border-white/10 hover:bg-white/10 transition text-white">
                  <Share2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="p-6 bg-white/[0.02] rounded-xl border border-white/5 backdrop-blur-sm relative group">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-700">Descrição da Live</h3>
                {isEditing && (
                  <div className="flex gap-2">
                    <button 
                      onClick={handleUpdateInfo}
                      disabled={isUpdating}
                      className="p-1.5 bg-green-600/20 text-green-500 rounded hover:bg-green-600/30 transition disabled:opacity-50"
                      title="Salvar"
                    >
                      <Check className="w-4 h-4" />
                    </button>
                    <button 
                      onClick={() => {
                        setIsEditing(false);
                        setEditTitle(room.title);
                        setEditDescription(room.description || '');
                      }}
                      className="p-1.5 bg-red-600/20 text-red-500 rounded hover:bg-red-600/30 transition"
                      title="Cancelar"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
              
              {isEditing ? (
                <textarea 
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="w-full h-32 bg-white/5 border border-white/10 rounded-lg p-3 text-sm text-gray-300 font-medium focus:outline-none focus:border-[#004595] scrollbar-hide resize-none"
                  placeholder="Escreva algo sobre sua transmissão..."
                />
              ) : (
                <p className="text-sm text-gray-400 leading-relaxed font-medium">
                  {room.description || "O streamer não forneceu uma descrição para esta sessão."}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Chat Sidebar */}
        <aside className="w-full md:w-96 flex-none bg-[#0a0a0a] border-l border-white/5 md:h-[calc(100vh-64px)]">
          <Chat roomId={id} />
        </aside>
      </div>
    </main>
  );
}
