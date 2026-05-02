'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, ShieldAlert, CreditCard, Sparkles } from 'lucide-react';

interface MonetizationOverlayProps {
  onPay: () => void;
  isPro: boolean;
}

export function MonetizationOverlay({ onPay, isPro }: MonetizationOverlayProps) {
  const [show, setShow] = useState(false);
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (isPro) return;

    const interval = setInterval(() => {
      setShow(true);
      setCountdown(5);
    }, 40000); // 40 seconds

    return () => clearInterval(interval);
  }, [isPro]);

  useEffect(() => {
    if (show && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [show, countdown]);

  if (!show || isPro) return null;

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6"
      >
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full bg-[#1a1a1a] p-8 rounded-xl border-2 border-[#004595] shadow-[0_0_50px_rgba(0,69,149,0.3)] relative text-center"
        >
          <div className="text-3xl font-black text-[#E30613] mb-4 uppercase tracking-tighter italic">
            Upgrade Necessário
          </div>
          
          <p className="text-gray-300 mb-6 text-sm">
            A transmissão foi pausada para exibição de anúncios obrigatórios.
          </p>

          <div className="bg-white/5 border border-white/10 rounded-lg p-6 mb-6">
            <div className="text-[10px] text-[#004595] mb-1 uppercase tracking-widest font-bold">
              Premium Vitalício
            </div>
            <div className="text-4xl font-black text-white">R$ 9,90</div>
            <div className="text-[10px] text-gray-500 mt-2 uppercase">
              Assista sem interrupções e apoie o streamer
            </div>
          </div>

          <button 
            onClick={onPay}
            className="w-full bg-[#E30613] text-white py-4 rounded-lg font-black hover:scale-[1.02] transition-transform shadow-[0_4px_15px_rgba(227,6,19,0.4)]"
          >
            REMOVER ANÚNCIOS AGORA
          </button>

          <button 
            disabled={countdown > 0}
            onClick={() => setShow(false)}
            className="mt-6 text-[10px] text-gray-500 uppercase tracking-widest cursor-pointer hover:text-white transition disabled:opacity-30"
          >
            {countdown > 0 ? (
              <span>Continuar com anúncios em {countdown}s</span>
            ) : (
              <span className="underline decoration-[#004595] underline-offset-4">Pular Anúncio</span>
            )}
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
