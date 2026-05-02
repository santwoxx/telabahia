'use client';

import React, { useState, useEffect, useRef, memo } from 'react';
import { Send, Smile } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { db } from '@/lib/firebase';
import { cn } from '@/lib/utils';
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  limit, 
  serverTimestamp 
} from 'firebase/firestore';

import { getRegionFlag } from '@/lib/regions';
import Image from 'next/image';

interface Message {
  id: string;
  userId: string;
  userName: string;
  userPhoto: string;
  userRegion?: string;
  text: string;
  createdAt: any;
}

const ChatMessage = memo(({ msg, isOwn, flagUrl }: { msg: Message; isOwn: boolean; flagUrl: string | null }) => {
  return (
    <div className="flex flex-col gap-1 group animate-in fade-in slide-in-from-left-2 duration-300">
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className={cn(
            "text-[11px] font-bold",
            isOwn ? "text-[#E30613]" : "text-[#004595]"
          )}>
            @{msg.userName.replace(/\s+/g, '_')}:
          </span>
          {flagUrl && flagUrl.length > 0 && (
            <div className="flex items-center gap-1 bg-white/5 px-1.5 py-0.5 rounded border border-white/5">
              <div className="relative w-3.5 h-2.5 overflow-hidden rounded-[1px]">
                <Image 
                  src={flagUrl} 
                  alt="Bandeira" 
                  fill 
                  className="object-cover"
                  unoptimized 
                />
              </div>
              <span className="text-[8px] text-gray-500 font-bold uppercase">{msg.userRegion}</span>
            </div>
          )}
          {isOwn && (
            <span className="text-[8px] bg-[#E30613]/10 text-[#E30613] px-1 rounded font-black uppercase">Eu</span>
          )}
        </div>
      </div>
      <p className="text-xs text-gray-200 break-words leading-relaxed font-medium">
        {msg.text}
      </p>
    </div>
  );
});

ChatMessage.displayName = 'ChatMessage';

export function Chat({ roomId }: { roomId: string }) {
  const { user, profile } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!roomId || !user) return;

    try {
      const q = query(
        collection(db, 'rooms', roomId, 'chat'),
        orderBy('createdAt', 'asc'),
        limit(100)
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const msgs = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Message[];
        setMessages(msgs);
      }, (error) => {
        console.warn("Permission denied listing chat messages:", error);
      });

      return () => unsubscribe();
    } catch (err) {
      console.error("Chat query setup error:", err);
    }
  }, [roomId, user]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !user) return;

    try {
      await addDoc(collection(db, 'rooms', roomId, 'chat'), {
        userId: user.uid,
        userName: profile?.displayName || user.displayName,
        userPhoto: user.photoURL,
        userRegion: profile?.region || 'Outra',
        text: inputText,
        createdAt: serverTimestamp(),
      });
      setInputText('');
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#141414] border-l border-white/10 w-full md:w-96 overflow-hidden">
      <div className="p-4 border-b border-white/5 flex items-center justify-between bg-black/20">
        <h3 className="font-bold text-xs uppercase tracking-widest text-gray-300">Chat da Transmissão</h3>
        <span className="text-[9px] text-gray-500 font-mono tracking-tighter">ID: {roomId.slice(0, 8)}</span>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide"
      >
        {messages.map((msg) => (
          <ChatMessage 
            key={msg.id} 
            msg={msg} 
            isOwn={msg.userId === profile?.uid} 
            flagUrl={getRegionFlag(msg.userRegion)}
          />
        ))}
        {messages.length === 0 && (
          <div className="h-full flex items-center justify-center text-gray-600 text-[10px] uppercase tracking-widest italic text-center px-4">
            Aguardando primeiras interações...
          </div>
        )}
      </div>

      <form onSubmit={handleSend} className="p-4 bg-black/40 border-t border-white/10">
        <div className="relative">
          <input 
            type="text" 
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Enviar mensagem..."
            className="w-full bg-[#0a0a0a] border border-white/10 rounded px-3 py-2 text-xs focus:outline-none focus:border-[#004595] transition-all placeholder:text-gray-700"
          />
          <button 
            type="submit"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-600 hover:text-[#004595] transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
}
