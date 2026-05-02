'use client';

import React from 'react';
import { Play, Info } from 'lucide-react';
import { motion } from 'motion/react';

import Image from 'next/image';

interface HeroProps {
  title: string;
  description: string;
  imageUrl: string;
  onPlay?: () => void;
  onStartStream?: () => void;
  canStream?: boolean;
}

export function Hero({ title, description, imageUrl, onPlay, onStartStream, canStream }: HeroProps) {
  return (
    <section className="relative h-[65vh] md:h-[75vh] w-full overflow-hidden border-b border-white/10 mx-auto">
      {/* Background Image */}
      <div className="absolute inset-0 transition-transform duration-1000 opacity-60">
        <Image 
          src={imageUrl || 'https://picsum.photos/seed/hero/1920/1080'} 
          alt={title || "Hero"} 
          fill 
          className="object-cover" 
          priority 
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />
      </div>

      {/* Content */}
      <div className="relative h-full flex flex-col justify-end pb-12 md:pb-20 px-6 md:px-12 max-w-4xl gap-3 md:gap-4">
        <div className="flex items-center gap-2 md:gap-3 mb-1">
          <span className="bg-[#FF6B00] text-[8px] md:text-[10px] px-2 py-0.5 font-black rounded shadow-[0_0_15px_rgba(255,107,0,0.4)] uppercase tracking-widest text-white">Ao Vivo</span>
          <span className="text-[8px] md:text-[10px] font-black uppercase tracking-[0.2em] text-[#004595] drop-shadow-[0_0_2px_rgba(0,69,149,0.2)]">Latência Real-time</span>
        </div>
        
        <motion.h1 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-4xl sm:text-6xl md:text-8xl font-black uppercase tracking-tighter leading-[0.85] text-white"
        >
          {title}
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-gray-300 max-w-2xl text-sm md:text-base mb-2 font-medium leading-relaxed opacity-80"
        >
          {description}
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, type: 'spring', stiffness: 100 }}
          className="grid grid-cols-1 xs:grid-cols-2 sm:flex sm:flex-wrap items-center gap-3 md:gap-4 mt-2"
        >
          <button 
            onClick={onPlay}
            className="flex items-center justify-center gap-2 bg-[#004595] text-white px-6 md:px-8 py-3 md:py-4 rounded font-black uppercase text-[10px] md:text-xs tracking-widest hover:bg-[#003a7a] transition shadow-xl border border-white/5 active:scale-95 duration-200"
          >
            <Play className="w-4 h-4 fill-current" />
            Assistir
          </button>
          
          {canStream && (
            <button 
              onClick={onStartStream}
              className="flex items-center justify-center gap-2 bg-[#FF6B00] text-white px-6 md:px-8 py-3 md:py-4 rounded font-black uppercase text-[10px] md:text-xs tracking-widest hover:bg-[#e66000] transition shadow-xl border border-white/5 active:scale-95 duration-200"
            >
              Iniciar Live
            </button>
          )}

          <button className="flex items-center justify-center gap-2 bg-white/5 text-white px-6 md:px-8 py-3 md:py-4 rounded font-black uppercase text-[10px] md:text-xs tracking-widest hover:bg-white/10 transition backdrop-blur-md border border-white/10 active:scale-95 duration-200 xs:col-span-2 sm:col-span-1">
            <Info className="w-4 h-4" />
            Detalhes
          </button>
        </motion.div>
      </div>
    </section>
  );
}
