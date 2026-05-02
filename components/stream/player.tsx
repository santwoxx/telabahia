'use client';

import React, { useEffect, useRef, useState, memo } from 'react';
import { Maximize, Volume2, Settings, Play, Pause, Check } from 'lucide-react';

interface PlayerProps {
  stream: MediaStream | null;
  isStreamer: boolean;
  onQualityChange?: (quality: Quality) => void;
}

type Quality = '1080p' | '720p' | '480p' | 'Auto';

export const Player = memo(function Player({ stream, isStreamer, onQualityChange }: PlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [quality, setQuality] = useState<Quality>('Auto');

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  const qualities: Quality[] = ['Auto', '1080p', '720p', '480p'];

  const handleQualityChange = (q: Quality) => {
    setQuality(q);
    setShowSettings(false);
    if (onQualityChange) onQualityChange(q);
  };

  return (
    <div className="relative w-full aspect-video bg-black group overflow-hidden bg-gradient-to-t from-black to-transparent">
      {stream ? (
        <video 
          ref={videoRef} 
          autoPlay 
          playsInline 
          muted={isStreamer} // Mute local stream to avoid feedback
          className="w-full h-full object-contain"
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-4">
          <div className="w-16 h-16 border-4 border-[#004595] border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 font-medium italic">Aguardando sinal da transmissão...</p>
        </div>
      )}

      {/* Controls Overlay */}
      <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition duration-300">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-6">
            <button className="hover:text-[#FF6B00] transition">
              <Pause className="w-6 h-6 fill-current" />
            </button>
            <div className="flex items-center gap-3">
              <Volume2 className="w-5 h-5 text-white" />
              <div className="w-24 h-1 bg-gray-600 rounded-full overflow-hidden">
                <div className="w-2/3 h-full bg-white" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-6 relative">
            <div className="relative">
              <Settings 
                className={`w-5 h-5 hover:rotate-45 transition cursor-pointer ${showSettings ? 'text-[#FF6B00] rotate-45' : 'text-white'}`} 
                onClick={() => setShowSettings(!showSettings)}
              />
              
              {showSettings && (
                <div className="absolute bottom-full right-0 mb-4 w-48 bg-[#111111]/95 border border-white/10 rounded-xl shadow-2xl backdrop-blur-xl overflow-hidden z-50">
                  <div className="p-3 border-b border-white/5">
                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Qualidade</span>
                  </div>
                  <div className="p-1">
                    {qualities.map((q) => (
                      <button
                        key={q}
                        onClick={() => handleQualityChange(q)}
                        className="w-full flex items-center justify-between px-3 py-2 text-xs font-bold hover:bg-white/5 rounded-lg transition"
                      >
                        <span className={quality === q ? 'text-[#FF6B00]' : 'text-gray-400'}>{q}</span>
                        {quality === q && <Check className="w-3 h-3 text-[#FF6B00]" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <Maximize className="w-5 h-5 hover:scale-110 transition cursor-pointer text-white" />
          </div>
        </div>
      </div>

      {isStreamer && (
        <div className="absolute top-4 left-4 flex items-center gap-2 bg-[#FF6B00] px-3 py-1 rounded text-xs font-bold uppercase tracking-widest shadow-lg">
          <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
          Transmitindo Ao Vivo
        </div>
      )}
    </div>
  );
});
