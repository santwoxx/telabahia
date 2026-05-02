'use client';

import React, { useEffect, useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Hero } from '@/components/home/hero';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, limit, orderBy } from 'firebase/firestore';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';
import { createRoom, findAvailableRoom } from '@/lib/room-service';

// Dynamically import StreamRow to split code and load it only when needed
const StreamRow = dynamic(() => import('@/components/home/stream-row').then(mod => mod.StreamRow), {
  loading: () => (
    <div className="py-2 md:py-4 px-4 md:px-12 animate-pulse">
      <div className="h-6 w-48 bg-white/5 rounded mb-4" />
      <div className="flex gap-4 overflow-hidden">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="flex-none w-56 sm:w-64 md:w-80 aspect-video bg-white/5 rounded-lg" />
        ))}
      </div>
    </div>
  )
});

export default function HomePage() {
  const { user, profile } = useAuth();
  const router = useRouter();
  const [rooms, setRooms] = useState<any[]>([]);

  // Memoize filtered rooms to prevent re-filtering on every render
  const { publicRooms, privateRooms } = useMemo(() => {
    return {
      publicRooms: rooms.filter((r: any) => !r.isPrivate),
      privateRooms: rooms.filter((r: any) => r.isPrivate)
    };
  }, [rooms]);

  const handleStartStream = async () => {
    if (!user) {
      router.push('/auth');
      return;
    }
    
    try {
      const roomId = await createRoom(user.uid, `${profile?.displayName || 'Usuário'}'s Stream`);
      router.push(`/room/${roomId}`);
    } catch (err) {
      alert("Erro ao criar sala. Verifique suas permissões.");
    }
  };

  useEffect(() => {
    if (!user) return;

    try {
      const q = query(
        collection(db, 'rooms'),
        where('isLive', '==', true),
        orderBy('createdAt', 'desc'),
        limit(20)
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const fetchedRooms = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setRooms(fetchedRooms);
      }, (error) => {
        console.warn("Permission denied listing rooms:", error);
      });

      return () => unsubscribe();
    } catch (err) {
      console.error("Query setup error:", err);
    }
  }, [user]);

  const featured = publicRooms[0] || {
    title: "Flamengo ao Vivo e Futebol da Bahia",
    description: "Assista aos jogos do Flamengo, Bahia, Vitória e muito mais ao vivo na TelaBahia. A maior plataforma de streaming de Itabuna para todo o Brasil com o menor delay.",
    thumbnail: "https://i.ibb.co/tpk3GHjF/telabahia-1.png"
  };

  return (
    <main className="min-h-screen bg-[#050505] pb-20">
      
      <Hero 
        title={featured.title}
        description={featured.description}
        imageUrl={featured.thumbnail}
        onPlay={async () => {
          if (featured.id) {
            const roomId = await findAvailableRoom(featured.id);
            router.push(`/room/${roomId}`);
          }
        }}
        onStartStream={handleStartStream}
        canStream={profile?.canStream || profile?.isAdmin}
      />

      <div className="-mt-8 sm:-mt-16 md:-mt-24 lg:-mt-32 relative z-10 space-y-4">
        <StreamRow 
          title="Ao Vivo Agora" 
          streams={publicRooms}
        />
        
        <StreamRow 
          title="Salas Privadas" 
          streams={privateRooms}
        />

        <StreamRow 
          title="Recomendados para Você" 
          streams={publicRooms}
        />
      </div>
    </main>
  );
}
