import React from 'react';
import { Crown, Sparkles, UserCheck, ShieldAlert, Footprints, Flame, Trophy } from 'lucide-react';
import { User } from '../types';

interface NavbarProps {
  currentUser: User;
  onUserChange: (user: User) => void;
  ageGroup: 'child' | 'adult';
  onAgeGroupChange: (group: 'child' | 'adult') => void;
}

export default function Navbar({
  currentUser,
  onUserChange,
  ageGroup,
  onAgeGroupChange
}: NavbarProps) {
  // Simple toggle between student and admin
  const toggleRole = () => {
    const nextRole = currentUser.role === 'admin' ? 'student' : 'admin';
    onUserChange({
      ...currentUser,
      role: nextRole
    });
  };

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${
      ageGroup === 'child'
        ? 'bg-amber-100 border-b-4 border-yellow-400 text-yellow-950 font-sans shadow-md'
        : 'bg-[#1E293B] border-b border-slate-700/50 text-slate-100'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-2">
            {ageGroup === 'child' ? (
              <div className="bg-yellow-400 p-1.5 rounded-full shadow-inner animate-bounce">
                <Crown size={28} className="text-rose-600" />
              </div>
            ) : (
              <Crown size={24} className="text-indigo-400" />
            )}
            <div>
              <span className={`font-bold text-lg leading-tight tracking-tight block ${
                ageGroup === 'child' ? 'text-amber-800 font-sans' : 'text-slate-50'
              }`}>
                Satranç Akademi
              </span>
              <span className="text-[10px] uppercase tracking-widest block opacity-75 font-mono">
                {ageGroup === 'child' ? '🎈 Oyun Krallığı' : '✦ AI Chess Master'}
              </span>
            </div>
          </div>

          {/* Configuration Toggles (Middle for screen widths) */}
          <div className="hidden md:flex items-center gap-4 text-xs font-medium">
            {/* Age group selector */}
            <div className={`p-1 rounded-full flex items-center ${
              ageGroup === 'child' ? 'bg-amber-200/60' : 'bg-slate-950 border border-slate-700/50'
            }`}>
              <button
                id="btn-child-mode"
                onClick={() => onAgeGroupChange('child')}
                className={`px-3 py-1.5 rounded-full flex items-center gap-1 transition-all duration-200 ${
                  ageGroup === 'child' ? 'bg-yellow-400 text-amber-950 font-bold shadow-xs scale-105' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                🎈 Çocuk Modu
              </button>
              <button
                id="btn-adult-mode"
                onClick={() => onAgeGroupChange('adult')}
                className={`px-3 py-1.5 rounded-full flex items-center gap-1 transition-all duration-200 ${
                  ageGroup === 'adult' ? 'bg-indigo-600 text-white font-bold shadow-xs scale-105' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                ♟ Yetişkinler
              </button>
            </div>

            {/* Test Administrator Switcher */}
            <button
              id="btn-toggle-role"
              onClick={toggleRole}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg border transition-all duration-200 ${
                currentUser.role === 'admin'
                  ? 'bg-rose-500/10 border-rose-500 text-rose-400 hover:bg-rose-500/20'
                  : 'bg-slate-800/10 border-slate-700 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
              title="Yönetim Paneli ile kullanıcı/kurs yönetmek için tıklayın"
            >
              {currentUser.role === 'admin' ? (
                <>
                  <ShieldAlert size={14} />
                  <span>Yönetici Paneli Açık</span>
                </>
              ) : (
                <>
                  <UserCheck size={14} />
                  <span>Yönetici Olarak Dene</span>
                </>
              )}
            </button>
          </div>

          {/* Right Section: Stats & Profile */}
          <div className="flex items-center gap-3">
            {/* Gamified stats */}
            <div className={`flex items-center gap-3 px-3 py-1.5 rounded-xl ${
              ageGroup === 'child' ? 'bg-amber-200/50 text-amber-900 border border-amber-300' : 'bg-slate-950 border border-slate-700/50 shadow-sm'
            }`}>
              {/* Streak */}
              <div className="flex items-center gap-1" title="Günlük Seri">
                <Flame size={16} className="text-orange-500 fill-orange-500" />
                <span className="font-bold text-sm">{currentUser.streak} gün</span>
              </div>
              
              {/* Points */}
              <div className="flex items-center gap-1" title="Kazanılan Akademi Puanı">
                <Trophy size={16} className="text-yellow-500 fill-yellow-500" />
                <span className="font-bold text-sm">{currentUser.points} XP</span>
              </div>
            </div>

            {/* User name indicator */}
            <div className="text-right">
              <span className="text-xs block opacity-75">Sıfatınız</span>
              <span className={`text-sm font-bold block ${
                ageGroup === 'child' ? 'text-rose-600' : 'text-indigo-400'
              }`}>
                {currentUser.name}
              </span>
            </div>
          </div>
        </div>

        {/* Mobile secondary toolbar for fast toggles */}
        <div className="md:hidden flex items-center justify-between pb-3 select-none text-xs">
          <div className={`p-0.5 rounded-full flex items-center w-full justify-around ${
            ageGroup === 'child' ? 'bg-amber-200/40' : 'bg-slate-950 border border-slate-700/50'
          }`}>
            <button
              onClick={() => onAgeGroupChange('child')}
              className={`flex-1 text-center py-1 rounded-full font-bold ${
                ageGroup === 'child' ? 'bg-yellow-400 text-amber-950 font-extrabold shadow-inner' : 'text-slate-400'
              }`}
            >
              🎈 Çocuk Modu
            </button>
            <button
              onClick={() => onAgeGroupChange('adult')}
              className={`flex-1 text-center py-1 rounded-full font-bold ${
                ageGroup === 'adult' ? 'bg-indigo-600 text-white font-extrabold shadow-inner' : 'text-slate-400'
              }`}
            >
              ♟ Yetişkin
            </button>
          </div>

          <button
            onClick={toggleRole}
            className="ml-2 flex items-center gap-1 px-2.5 py-1.5 rounded-lg border bg-slate-800/20 border-slate-700 text-slate-400 text-[10px]"
          >
            {currentUser.role === 'admin' ? 'Kapat ✖' : 'Yönetici Ol'}
          </button>
        </div>

      </div>
    </header>
  );
}
