'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Search, Bell, LogOut, Tv, Menu, X, Home, Compass, Heart, Shield } from 'lucide-react';
import Image from 'next/image';
import { useAuth } from '@/hooks/use-auth';
import { cn } from '@/lib/utils';

import { getRegionFlag } from '@/lib/regions';

export function Navbar() {
  const { user, profile, logout } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  
  const userFlag = getRegionFlag(profile?.region);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 0);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { href: '/', icon: Home, label: 'Início' },
    { href: '#', icon: Compass, label: 'Transmissões' },
    { href: '#', icon: Heart, label: 'Salas Privadas' },
  ];

  return (
    <>
      <nav className={cn(
        "fixed top-0 w-full z-50 transition-all duration-300 px-4 md:px-8 py-3 md:py-4 flex items-center justify-between",
        isScrolled ? "bg-[#0a0a0a] border-b border-white/5 shadow-lg" : "bg-gradient-to-b from-[#141414] to-transparent"
      )}>
        <div className="flex items-center gap-4 md:gap-12">
          <button 
            onClick={() => setIsMobileMenuOpen(true)}
            className="md:hidden p-2 text-white hover:bg-white/5 rounded-lg transition"
          >
            <Menu className="w-6 h-6" />
          </button>
          
          <Link href="/" className="flex items-center gap-2 hover:scale-105 transition-transform duration-300 relative h-10 md:h-14 w-32 md:w-44">
            <Image 
              src="https://i.ibb.co/tpk3GHjF/telabahia-1.png" 
              alt="TelaBahia" 
              fill
              className="object-contain"
              priority
              referrerPolicy="no-referrer"
            />
          </Link>

          <div className="hidden md:flex items-center gap-8 text-[10px] font-black uppercase tracking-widest">
            {navLinks.map((link) => (
              <Link 
                key={link.label}
                href={link.href} 
                className="text-gray-400 hover:text-[#FF6B00] transition flex items-center gap-2"
              >
                {link.label}
              </Link>
            ))}
            {profile?.isAdmin && (
              <Link 
                href="/admin" 
                className="px-3 py-1 bg-[#FF6B00]/20 border border-[#FF6B00]/20 rounded text-[#FF6B00] font-black uppercase tracking-widest text-[10px] hover:bg-[#FF6B00]/30 transition-all shadow-[0_0_15px_rgba(255,107,0,0.1)]"
              >
                Acesso Restrito
              </Link>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3 md:gap-5">
          <div className="hidden sm:flex items-center gap-4">
            <Search className="w-5 h-5 cursor-pointer hover:text-white transition text-gray-400" />
            <Bell className="w-5 h-5 cursor-pointer hover:text-white transition text-gray-400" />
          </div>
          
          {user ? (
            <div className="flex items-center gap-2 md:gap-4">
              {(profile?.canStream || profile?.isAdmin) && (
                <Link 
                  href="/create-room" 
                  className="flex items-center gap-2 bg-[#004595] text-white px-3 md:px-4 py-2 rounded text-[10px] md:text-xs font-black uppercase tracking-widest hover:bg-[#003a7a] transition border border-white/5 shadow-[0_0_20px_rgba(0,69,149,0.2)]"
                >
                  <Tv className="w-4 h-4" />
                  <span className="hidden xs:block">Transmitir</span>
                </Link>
              )}
              <div className="group relative">
                <div className="w-8 h-8 md:w-10 md:h-10 relative overflow-hidden rounded-lg cursor-pointer border border-white/10 hover:border-[#FF6B00] transition-colors">
                  <Image 
                    src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} 
                    alt="Profile" 
                    fill
                    className="object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="absolute right-0 top-full mt-3 w-56 bg-[#0a0a0a]/95 border border-white/5 rounded-xl shadow-2xl hidden md:group-hover:block overflow-hidden backdrop-blur-xl">
                  <div className="p-4 border-b border-white/5 flex items-center gap-3">
                    <div className="w-8 h-8 relative rounded-md overflow-hidden">
                      <Image 
                        src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} 
                        fill
                        className="object-cover" 
                        alt="Avatar" 
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex flex-col">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-black text-white">{profile?.displayName || user.displayName}</span>
                        {userFlag && (
                          <div className="relative w-3.5 h-2.5 overflow-hidden rounded-[1px] border border-white/10">
                            <Image src={userFlag || 'https://i.ibb.co/tpk3GHjF/telabahia-1.png'} alt="Bahia" fill className="object-cover" unoptimized />
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] text-[#FF6B00] font-bold uppercase tracking-widest">{profile?.role || 'User'}</span>
                        {profile?.region && (
                          <span className="text-[8px] text-gray-500 font-bold uppercase border-l border-white/10 pl-2">{profile.region}</span>
                        )}
                      </div>
                    </div>
                  </div>
                  {profile?.isAdmin && (
                    <Link 
                      href="/admin" 
                      className="w-full text-left p-4 text-[10px] font-black uppercase tracking-widest hover:bg-white/5 text-gray-400 hover:text-white flex items-center gap-2 transition"
                    >
                      <Shield className="w-4 h-4" />
                      Painel Administrativo
                    </Link>
                  )}
                  <button 
                    onClick={logout}
                    className="w-full text-left p-4 text-[10px] font-black uppercase tracking-widest hover:bg-[#FF6B00]/10 text-gray-400 hover:text-white flex items-center gap-2 transition"
                  >
                    <LogOut className="w-4 h-4" />
                    Sair do TelaBahia
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <Link 
              href="/auth"
              className="bg-[#FF6B00] text-white px-6 md:px-8 py-2 md:py-2.5 rounded text-[10px] md:text-xs font-black uppercase tracking-widest hover:bg-[#e66000] transition shadow-lg shadow-orange-900/20"
            >
              Entrar
            </Link>
          )}
        </div>
      </nav>

      {/* Mobile Menu Drawer Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Menu Drawer */}
      <div className={cn(
        "fixed top-0 left-0 bottom-0 w-[280px] bg-[#050505] border-r border-white/5 z-[110] transform transition-transform duration-300 md:hidden flex flex-col shadow-2xl",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-6 flex items-center justify-between border-b border-white/5">
          <Link href="/" className="flex items-center gap-2 relative h-8 w-24" onClick={() => setIsMobileMenuOpen(false)}>
            <Image 
              src="https://i.ibb.co/tpk3GHjF/telabahia-1.png" 
              alt="TelaBahia" 
              fill
              className="object-contain"
              referrerPolicy="no-referrer"
            />
          </Link>
          <button onClick={() => setIsMobileMenuOpen(false)} className="p-2 text-gray-400 hover:text-white transition">
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 p-6 space-y-8 overflow-y-auto">
          <div className="space-y-1">
            <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-4">Navegação</p>
            {navLinks.map((link) => (
              <Link 
                key={link.label}
                href={link.href} 
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-4 p-3 text-sm font-bold text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
              >
                <link.icon className="w-5 h-5 text-[#FF6B00]" />
                {link.label}
              </Link>
            ))}
          </div>

          {(profile?.canStream || profile?.isAdmin) && (
            <div className="space-y-4">
              <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-2">Transmissão</p>
              <Link 
                href="/create-room" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-4 p-3 text-sm font-bold bg-[#004595]/10 text-[#004595] border border-[#004595]/20 rounded-lg"
              >
                <Tv className="w-5 h-5" />
                Criar Transmissão
              </Link>
            </div>
          )}

          {profile?.isAdmin && (
            <div className="space-y-4">
              <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-2">Admin</p>
              <Link 
                href="/admin" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-4 p-3 text-sm font-bold bg-[#FF6B00]/10 text-[#FF6B00] border border-[#FF6B00]/20 rounded-lg"
              >
                <Shield className="w-5 h-5" />
                Painel Administrativo
              </Link>
            </div>
          )}

          <div className="pt-6 border-t border-white/5">
            <p className="text-[10px] font-black text-gray-600 uppercase tracking-widest mb-4">Minha Conta</p>
            {user ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-white/5 rounded-lg">
                  <div className="w-10 h-10 relative overflow-hidden rounded-md flex-none">
                    <Image 
                      src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`} 
                      fill
                      className="object-cover" 
                      alt="User" 
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex flex-col overflow-hidden">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-white truncate">{profile?.displayName || user.displayName}</span>
                      {userFlag && (
                        <div className="relative w-3.5 h-2.5 overflow-hidden rounded-[1px] border border-white/10 flex-none">
                          <Image src={userFlag || 'https://i.ibb.co/tpk3GHjF/telabahia-1.png'} alt="Bahia" fill className="object-cover" unoptimized />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-gray-500 truncate">{user.email}</span>
                      {profile?.region && (
                        <span className="text-[9px] text-[#FF6B00] font-bold uppercase border-l border-white/10 pl-2">{profile.region}</span>
                      )}
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => {
                    logout();
                    setIsMobileMenuOpen(false);
                  }}
                  className="flex items-center gap-4 p-3 text-sm font-bold text-red-500 hover:bg-red-500/10 w-full rounded-lg transition-all"
                >
                  <LogOut className="w-5 h-5" />
                  Sair do TelaBahia
                </button>
              </div>
            ) : (
              <Link 
                href="/auth" 
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-center gap-2 p-4 bg-[#FF6B00] text-white rounded-xl font-black uppercase text-xs tracking-widest shadow-lg shadow-orange-900/20"
              >
                Entrar Agora
              </Link>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
