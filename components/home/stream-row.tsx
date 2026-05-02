'use client';

import React, { useRef, memo } from 'react';
import { ChevronLeft, ChevronRight, Play, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth';
import { deleteRoom } from '@/lib/room-service';

import { getRegionFlag } from '@/lib/regions';

interface Stream {
  id: string;
  title: string;
  streamerName: string;
  streamerRegion?: string;
  thumbnail: string;
  viewersCount: number;
}

interface StreamRowProps {
  title: string;
  streams: Stream[];
}

export const StreamRow = memo(function StreamRow({ title, streams }: StreamRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const { profile } = useAuth();

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollTo = direction === 'left' ? scrollLeft - clientWidth : scrollLeft + clientWidth;
      rowRef.current.scrollTo({ left: scrollTo, behavior: 'smooth' });
    }
  };

  const handleDelete = async (e: React.MouseEvent, roomId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm("Deletar esta transmissão permanentemente?")) {
      try {
        await deleteRoom(roomId);
      } catch (err) {
        console.error("Erro ao deletar:", err);
      }
    }
  };

  return (
    <div className="space-y-4 px-4 md:px-12 py-4 md:py-6 group">
      <div className="flex items-center justify-between">
        <h2 className="text-lg md:text-xl font-black text-white transition cursor-pointer uppercase tracking-tighter">
          {title}
        </h2>
        <span className="text-[10px] md:text-xs text-[#FF6B00] font-black cursor-pointer uppercase tracking-widest hover:text-white transition-colors">Ver Tudo</span>
      </div>

      <div className="relative">
        <button 
          onClick={() => scroll('left')}
          className="absolute left-0 top-0 bottom-0 z-20 w-10 md:w-12 bg-black/80 opacity-0 md:group-hover:opacity-100 transition flex items-center justify-center hover:bg-[#FF6B00]/40"
        >
          <ChevronLeft className="w-6 md:w-8 h-6 md:h-8" />
        </button>

        <div 
          ref={rowRef}
          className="flex gap-4 md:gap-6 overflow-x-auto md:overflow-x-hidden scrollbar-hide scroll-smooth pb-6 pt-2 px-1"
        >
          {streams.map((stream) => (
            <Link 
              key={stream.id} 
              href={`/room/${stream.id}`}
              className="relative flex-none w-56 sm:w-64 md:w-80 bg-[#111111] rounded-lg border border-white/5 overflow-hidden group/card scale-100 hover:scale-[1.03] transition-all duration-300 z-10 hover:z-30 shadow-2xl hover:border-[#FF6B00]/50"
            >
              <div className="aspect-video bg-gray-900 overflow-hidden relative">
                <Image 
                  src={stream.thumbnail || `https://picsum.photos/seed/${stream.id}/800/450`} 
                  alt={stream.title} 
                  fill
                  className="object-cover opacity-90 group-hover/card:opacity-100 transition grayscale-[0.2] group-hover/card:grayscale-0" 
                  sizes="(max-width: 768px) 224px, 320px"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-3 left-3 bg-[#004595] px-2 py-1 text-[10px] font-black rounded flex items-center gap-1.5 shadow-xl border border-white/10 z-10">
                  <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
                  {stream.viewersCount} <span className="opacity-70">ATIVOS</span>
                </div>
                <div className="absolute top-3 right-3 bg-[#FF6B00] px-2 py-1 text-[9px] font-black rounded uppercase tracking-widest shadow-xl z-10">Live</div>
                {profile?.isAdmin && (
                  <button 
                    onClick={(e) => handleDelete(e, stream.id)}
                    className="absolute bottom-3 right-3 bg-red-600/80 hover:bg-red-600 p-2 rounded-lg backdrop-blur-md transition-all shadow-xl border border-red-500/30 z-50 pointer-events-auto"
                    title="Deletar Transmissão"
                  >
                    <Trash2 className="w-4 h-4 text-white" />
                  </button>
                )}
              </div>
              <div className="px-4 py-4 space-y-1">
                <h3 className="text-sm font-black truncate text-white uppercase tracking-tight group-hover/card:text-[#FF6B00] transition">{stream.title}</h3>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">
                      @{(stream.streamerName || 'usuario').toLowerCase().replace(/\s+/g, '_')}
                    </p>
                    {stream.streamerRegion && getRegionFlag(stream.streamerRegion) && (
                      <div className="relative w-3.5 h-2.5 overflow-hidden rounded-[1px] border border-white/10 opacity-70">
                        <Image 
                          src={getRegionFlag(stream.streamerRegion) || 'https://i.ibb.co/tpk3GHjF/telabahia-1.png'} 
                          alt="Região" 
                          fill 
                          className="object-cover" 
                          unoptimized 
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          ))}
          {streams.length === 0 && (
            <div className="w-full h-40 flex items-center justify-center text-gray-500 border border-dashed border-white/5 rounded-xl text-xs uppercase tracking-widest bg-white/[0.01]">
              Aguardando transmissões...
            </div>
          )}
        </div>

        <button 
          onClick={() => scroll('right')}
          className="absolute right-0 top-0 bottom-0 z-20 w-12 bg-black/80 opacity-0 group-hover:opacity-100 transition flex items-center justify-center hover:bg-[#FF6B00]/40"
        >
          <ChevronRight className="w-8 h-8" />
        </button>
      </div>
    </div>
  );
});
