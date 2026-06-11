import React from 'react';
import { Trophy, CheckCircle, Award, Target, HelpCircle, Star } from 'lucide-react';
import { User, Lesson } from '../types';

interface ProgressTrackerProps {
  currentUser: User;
  lessons: Lesson[];
  ageGroup: 'child' | 'adult';
}

export default function ProgressTracker({
  currentUser,
  lessons,
  ageGroup
}: ProgressTrackerProps) {
  // Filter lessons based on current view/category for appropriate progress
  const filteredLessons = lessons; // Or specifically for children/adults if wanted, let's keep it complete
  const totalLessons = filteredLessons.length;
  const completedCount = filteredLessons.filter(l => currentUser.completedLessons.includes(l.id)).length;
  const progressPercent = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  // Let's compute rank title based on XP points
  let rankTitle = 'Acemi Er';
  let rankColor = 'text-slate-400';
  if (currentUser.points > 800) {
    rankTitle = ageGroup === 'child' ? '👑 Satranç Şampiyonu Ejderha' : 'Grandmaster (Büyükusta)';
    rankColor = 'text-yellow-500 font-extrabold';
  } else if (currentUser.points > 450) {
    rankTitle = ageGroup === 'child' ? '🛸 Uçan At Ustası' : 'Usta Adayı (CM)';
    rankColor = 'text-purple-400 font-bold';
  } else if (currentUser.points > 200) {
    rankTitle = ageGroup === 'child' ? '🛡️ Şövalye Kale' : 'İleri Düzey Konum Analisti';
    rankColor = 'text-blue-400 font-semibold';
  } else if (currentUser.points > 100) {
    rankTitle = ageGroup === 'child' ? '🌟 Parlayan Piyon' : 'Kulüp Oyuncusu';
    rankColor = 'text-emerald-400';
  }

  return (
    <div className={`p-6 rounded-2xl border transition-all duration-300 ${
      ageGroup === 'child'
        ? 'bg-gradient-to-br from-amber-50 to-pink-50 border-4 border-yellow-300 shadow-md text-amber-950'
        : 'bg-slate-900/50 border-slate-800 text-slate-100'
    }`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        
        {/* Statistics and Title */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Trophy className={ageGroup === 'child' ? 'text-rose-500 animate-spin-slow' : 'text-yellow-500'} size={24} />
            <h3 className="text-lg font-bold">
              {ageGroup === 'child' ? '🏆 Süper Gelişim Haritanız' : 'Akademik İlerleme Durumu'}
            </h3>
          </div>
          
          <p className="text-sm opacity-80 max-w-md">
            {ageGroup === 'child' ? (
              'Bol bol oyun çöz, dersleri tamamla ve efsanevi unvanların kilidini aç! Sen harika gidiyorsun.'
            ) : (
              'Etkinlik gelişiminiz ve fethettiğiniz teorik şemalar analiz ediliyor. Çalışmalara sadık kalarak elo seviyenizi artırın.'
            )}
          </p>

          {/* Rank Badge */}
          <div className="mt-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-black/10">
            <Award size={16} className="text-amber-500" />
            <span className="text-xs uppercase font-mono tracking-wider">Unvanınız: </span>
            <span className={`text-xs ${rankColor}`}>{rankTitle}</span>
          </div>
        </div>

        {/* Dynamic Progress circular representation or bars */}
        <div className="flex flex-col items-center md:items-end gap-2 shrink-0">
          <span className="text-sm font-semibold">Tüm Akademi İlerlemesi</span>
          <div className="flex items-center gap-4">
            {/* Progress Bar */}
            <div className="w-48 bg-black/20 h-4 rounded-full overflow-hidden border border-white/5 relative">
              <div
                className={`h-full rounded-full transition-all duration-1000 ${
                  ageGroup === 'child' ? 'bg-gradient-to-r from-teal-400 to-emerald-500' : 'bg-gradient-to-r from-indigo-500 to-indigo-700'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-2xl font-black font-mono">{progressPercent}%</span>
          </div>

          <div className="flex gap-4 text-xs font-mono opacity-80 mt-1">
            <div className="flex items-center gap-1">
              <CheckCircle size={12} className="text-emerald-500" />
              <span>{completedCount} / {totalLessons} Ders Tamam</span>
            </div>
            
            <div className="flex items-center gap-1">
              <Star size={12} className="text-yellow-500 fill-yellow-500" />
              <span>{currentUser.points} Puan</span>
            </div>
          </div>
        </div>

      </div>

      {/* Gamified Kids Badges */}
      {ageGroup === 'child' && (
        <div className="mt-6 border-t-2 border-yellow-200/50 pt-4">
          <span className="text-xs font-bold text-amber-800 select-none block mb-2">🎈 Rozet Koleksiyonunuz:</span>
          <div className="flex flex-wrap gap-2">
            <div className={`p-2 rounded-xl flex items-center gap-1 text-xs border ${completedCount >= 1 ? 'bg-green-100 border-green-300 text-green-950' : 'bg-neutral-100 border-neutral-300 opacity-40 text-neutral-500'}`}>
              🚀 <span className="font-bold">İlk Adım (1 Ders)</span>
            </div>
            <div className={`p-2 rounded-xl flex items-center gap-1 text-xs border ${currentUser.points >= 300 ? 'bg-yellow-100 border-yellow-400 text-yellow-950' : 'bg-neutral-100 border-neutral-300 opacity-40 text-neutral-500'}`}>
              ⭐ <span className="font-bold">Puan Canavarı (300 XP)</span>
            </div>
            <div className={`p-2 rounded-xl flex items-center gap-1 text-xs border ${currentUser.streak >= 5 ? 'bg-orange-100 border-orange-300 text-orange-950' : 'bg-neutral-100 border-neutral-300 opacity-40 text-neutral-500'}`}>
              🔥 <span className="font-bold">Yorulmayan Şampiyon (5 Gün)</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
