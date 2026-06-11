import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import ProgressTracker from './components/ProgressTracker';
import LessonDetail from './components/LessonDetail';
import AdminPanel from './components/AdminPanel';
import FamousGamesAnalysis from './components/FamousGamesAnalysis';
import ExternalImport from './components/ExternalImport';
import { Course, Lesson, User, BoardTheme } from './types';
import { 
  DEFAULT_COURSES, 
  DEFAULT_LESSONS, 
  INITIAL_USERS 
} from './data/defaultData';
import { 
  Crown, Sparkles, BookOpen, Swords, Trophy, Users, Shield, 
  Star, Flame, ChevronRight, HelpCircle, Palette, CircleDot 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Persistence state loaders with LocalStorage
  const [courses, setCourses] = useState<Course[]>(() => {
    const saved = localStorage.getItem('sa_courses');
    return saved ? JSON.parse(saved) : DEFAULT_COURSES;
  });

  const [lessons, setLessons] = useState<Lesson[]>(() => {
    const saved = localStorage.getItem('sa_lessons');
    return saved ? JSON.parse(saved) : DEFAULT_LESSONS;
  });

  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('sa_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User>(() => {
    const saved = localStorage.getItem('sa_currentUser');
    if (saved) return JSON.parse(saved);
    // default to student adult initially
    return INITIAL_USERS[0];
  });

  const [ageGroup, setAgeGroup] = useState<'child' | 'adult'>(() => {
    return currentUser.ageGroup;
  });

  const [boardTheme, setBoardTheme] = useState<BoardTheme>(() => {
    const saved = localStorage.getItem('sa_boardTheme');
    return (saved as BoardTheme) || 'classic';
  });

  // Active Main Navigation tab
  const [activeTab, setActiveTab] = useState<'learn' | 'famous-g' | 'import-g' | 'progress' | 'admin'>('learn');
  
  // Selected course / Active lesson details
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);

  // Synchronizers of persistence
  useEffect(() => {
    localStorage.setItem('sa_courses', JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem('sa_lessons', JSON.stringify(lessons));
  }, [lessons]);

  useEffect(() => {
    localStorage.setItem('sa_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('sa_currentUser', JSON.stringify(currentUser));
    localStorage.setItem('sa_users', JSON.stringify(
      users.map(u => u.id === currentUser.id ? currentUser : u)
    ));
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('sa_boardTheme', boardTheme);
  }, [boardTheme]);

  // Adjust app default age categories whenever user changes profiles
  const handleUserChange = (u: User) => {
    setCurrentUser(u);
    setAgeGroup(u.ageGroup);
  };

  const handleAgeGroupChange = (group: 'child' | 'adult') => {
    setAgeGroup(group);
    setCurrentUser(prev => ({ ...prev, ageGroup: group }));
    // reset selection so they see category specific menus
    setSelectedCourse(null);
    setSelectedLesson(null);
  };

  // Upgraders of Progress (lessons/puzzles)
  const handleLessonCompleted = (lessonId: string, pointsEarned: number) => {
    if (currentUser.completedLessons.includes(lessonId)) return;

    setCurrentUser(prev => ({
      ...prev,
      completedLessons: [...prev.completedLessons, lessonId],
      points: prev.points + pointsEarned,
      streak: prev.streak + 1
    }));
  };

  const handlePuzzleSolved = (lessonId: string, pointsEarned: number) => {
    if (currentUser.completedPuzzles.includes(lessonId)) return;

    setCurrentUser(prev => ({
      ...prev,
      completedPuzzles: [...prev.completedPuzzles, lessonId],
      points: prev.points + pointsEarned
    }));
  };

  // Interconnected famous game trigger inside example lesson card
  const handleLoadFamousGameSearch = (gameTitle: string, moves: string[]) => {
    setActiveTab('famous-g');
    // Scroll smoothly to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filtered courses depending on Child mode vs Adult Mode
  const displayedCourses = courses.filter(c => c.category === ageGroup);

  return (
    <div className={`min-h-screen pb-16 flex flex-col font-sans transition-colors duration-300 ${
      ageGroup === 'child' 
        ? 'bg-[#fffbeb] text-[#451a03] selection:bg-rose-250 selection:text-white' 
        : 'bg-[#0F172A] text-slate-200'
    }`}>
      
      {/* Top Navigation */}
      <Navbar
        currentUser={currentUser}
        onUserChange={handleUserChange}
        ageGroup={ageGroup}
        onAgeGroupChange={handleAgeGroupChange}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full mt-6 space-y-6 flex-grow">
        
        {/* Dynamic header banner depending on age selection (Children playful vs Adult Minimalist) */}
        <AnimatePresence mode="wait">
          {ageGroup === 'child' ? (
            <motion.div
              key="child-banner"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="bg-gradient-to-r from-yellow-300 via-pink-400 to-indigo-400 p-6 rounded-2xl text-white shadow-lg space-y-2 relative overflow-hidden"
              style={{ borderRadius: '24px' }}
            >
              {/* Overlay graphics */}
              <div className="absolute right-4 top-2 opacity-15 pointer-events-none select-none">
                <Crown size={120} className="text-white transform rotate-12" />
              </div>
              
              <div className="flex items-center gap-2">
                <Sparkles className="animate-spin-slow text-yellow-100" />
                <span className="text-xs uppercase font-extrabold tracking-widest bg-white/20 px-2 py-0.5 rounded-full">
                  Lolipop Satranç Dünyası
                </span>
                <span className="text-xs font-bold">🎈 Hoş Geldin Kahraman!</span>
              </div>
              
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight leading-none drop-shadow-sm font-sans">
                Satranç Ejderhası Olmaya Hazır Mısın?
              </h1>
              <p className="text-xs sm:text-sm text-yellow-50 font-medium max-w-xl">
                Burada kalelerin uçtuğu, piyonların ödüller için yarıştığı ve atların sihirli adımlar attığı süper bir macera seni bekliyor!
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="adult-banner"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="bg-[#1E293B] border border-slate-700/50 p-6 rounded-2xl text-slate-100 space-y-2 relative shadow-xl"
            >
              <div className="flex items-center gap-1.5 text-indigo-400 text-xs uppercase font-mono tracking-widest font-bold">
                <BookOpen size={13} />
                <span>Teorik Satranç Eğitim Konsolu</span>
              </div>

              <h1 className="text-2xl font-black tracking-tight text-white leading-tight">
                AI Destekli Satranç Gelişim Platformu
              </h1>
              
              <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
                Açılış varyasyonlarını analiz edin, etkileşimli bulmacalarla taktik vizyonunuzu geliştirin ve lichess/chess.com geçmiş maceralarınızı Gemini AI derin motor çözümlemeleriyle zenginleştirin.
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Global Board Theme configuration bar (Satisfaction check: Req 11) */}
        <div className={`p-4 rounded-xl border flex flex-wrap items-center justify-between gap-4 text-xs font-semibold ${
          ageGroup === 'child' ? 'bg-amber-100/50 border-yellow-250' : 'bg-[#1E293B] border-slate-700/50 shadow-sm'
        }`}>
          <div className="flex items-center gap-1.5 opacity-85">
            <Palette size={14} className="text-indigo-400" />
            <span>Kişiselleştirilmiş Tahta Temanız:</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'classic', label: 'Classic Slate ♟' },
              { id: 'wood', label: 'Eski Ahşap 🌳' },
              { id: 'cyber', label: 'Neon Cyber ⚡' },
              { id: 'glass', label: 'Ice Glass ❄️' },
              { id: 'children', label: 'Çocuk Gökkuşağı 🎈' }
            ].map(thm => (
              <button
                key={thm.id}
                onClick={() => setBoardTheme(thm.id as BoardTheme)}
                className={`py-1 px-3 rounded-full border transition-all cursor-pointer ${
                  boardTheme === thm.id
                    ? 'bg-indigo-600 text-white border-indigo-500 font-bold scale-102 shadow-sm'
                    : ageGroup === 'child'
                      ? 'bg-white hover:bg-neutral-50 text-amber-950 border-yellow-200'
                      : 'bg-slate-900 hover:bg-slate-800 text-slate-350 border-slate-700/50'
                }`}
              >
                {thm.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main Tab Controller - Styled elegantly as pill layout in sleek interface */}
        <div className={`p-1 rounded-xl flex flex-wrap items-center gap-1 select-none ${
          ageGroup === 'child'
            ? 'bg-amber-150/40 border-4 border-yellow-250'
            : 'bg-slate-800/40 border border-slate-700/30 shadow-inner'
        }`}>
          <button
            onClick={() => setActiveTab('learn')}
            className={`py-2.5 px-4 rounded-lg text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'learn'
                ? 'bg-indigo-600 text-white font-extrabold shadow-md shadow-indigo-500/20'
                : ageGroup === 'child'
                  ? 'bg-white hover:bg-yellow-50 text-amber-900 border border-yellow-200'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <BookOpen size={16} />
            Eğitsel Kurslar
          </button>

          <button
            onClick={() => setActiveTab('famous-g')}
            className={`py-2.5 px-4 rounded-lg text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'famous-g'
                ? 'bg-indigo-600 text-white font-extrabold shadow-md shadow-indigo-500/20'
                : ageGroup === 'child'
                  ? 'bg-white hover:bg-yellow-50 text-amber-900 border border-yellow-200'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <Swords size={16} />
            Ünlü Açılış Analizleri (AI)
          </button>

          <button
            onClick={() => setActiveTab('import-g')}
            className={`py-2.5 px-4 rounded-lg text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'import-g'
                ? 'bg-indigo-600 text-white font-extrabold shadow-md shadow-indigo-500/20'
                : ageGroup === 'child'
                  ? 'bg-white hover:bg-yellow-50 text-amber-900 border border-yellow-200'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <Trophy size={16} />
            Lichess / Chess.com İthalat (AI)
          </button>

          <button
            onClick={() => setActiveTab('progress')}
            className={`py-2.5 px-4 rounded-lg text-sm font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'progress'
                ? 'bg-indigo-600 text-white font-extrabold shadow-md shadow-indigo-500/20'
                : ageGroup === 'child'
                  ? 'bg-white hover:bg-yellow-50 text-amber-900 border border-yellow-200'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
            }`}
          >
            <Users size={16} />
            Gelişim Grafiğim (İstatistik)
          </button>

          {/* Admin panel tab (Only visible if admin switch turned true in navbar!) */}
          {currentUser.role === 'admin' && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`py-2.5 px-4 rounded-lg text-sm font-bold flex items-center gap-2 border transition-all cursor-pointer ml-auto ${
                activeTab === 'admin'
                  ? 'bg-rose-600 text-white border-rose-600 font-extrabold shadow-md shadow-rose-500/20'
                  : 'bg-rose-950/20 border-rose-900/30 text-rose-450 hover:bg-rose-950/30'
              }`}
            >
              <Shield size={16} />
              CMS Yönetimi (Admin)
            </button>
          )}
        </div>


        {/* Active Route Content Area with Animations */}
        <div className="pt-2">
          
          {/* LEARN PAGE */}
          {activeTab === 'learn' && (
            <div className="space-y-6">
              
              {!selectedCourse ? (
                // Courses Dashboard list view
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className={`text-sm font-bold uppercase ${ageGroup === 'child' ? 'text-amber-800' : 'text-slate-400'}`}>
                      {ageGroup === 'child' ? '🎈 Seçebileceğin Eğlenceli Kurslar:' : 'Kayıt Olup İlerleyebileceğiniz Kurs Kataloğu:'}
                    </span>
                    
                    {/* Visual notice highlighting current filtered view targets children/adults */}
                    <span className="text-[10px] font-bold px-2 py-1 rounded bg-black/10 border border-white/5 flex items-center gap-1">
                      <CircleDot size={8} className="text-indigo-400" />
                      <span>{ageGroup === 'child' ? 'Filtre: Çocuklar İçin 7+' : 'Filtre: Yetişkinler Odaklı'}</span>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {displayedCourses.map(c => {
                      const courseLessons = lessons.filter(l => l.courseId === c.id);
                      const completedInCourse = courseLessons.filter(l => currentUser.completedLessons.includes(l.id)).length;
                      
                      return (
                        <div
                          key={c.id}
                          className={`p-6 border transition-all duration-300 relative group flex flex-col justify-between ${
                            ageGroup === 'child'
                              ? 'bg-white border-4 border-yellow-300 rounded-2xl hover:border-pink-300 hover:-translate-y-1 shadow-md text-amber-950'
                              : 'bg-slate-900 border-slate-850 hover:border-indigo-500/40 rounded-xl hover:bg-slate-900/80 hover:-translate-y-0.5'
                          }`}
                        >
                          <div>
                            <div className="flex justify-between items-start gap-4">
                              <span className={`text-[10px] uppercase tracking-widest font-black px-2 py-0.5 rounded-full ${
                                ageGroup === 'child' ? 'bg-amber-100 text-amber-850' : 'bg-slate-950 text-slate-400 font-mono'
                              }`}>
                                {c.difficulty}
                              </span>

                              <span className="text-xs font-semibold opacity-80">
                                {completedInCourse} / {courseLessons.length} Bölüm
                              </span>
                            </div>

                            <h3 className="text-lg font-extrabold tracking-tight mt-3 text-white group-hover:text-indigo-400 transition-colors">
                              {c.title}
                            </h3>
                            
                            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                              {c.description}
                            </p>
                          </div>

                          <div className="mt-6 pt-4 border-t border-slate-800/40 flex justify-between items-center">
                            {/* Simple inline progress percent */}
                            <div className="flex items-center gap-1 text-[10px] text-slate-500">
                              <div className="w-16 bg-black/20 h-2 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-emerald-500 rounded-full" 
                                  style={{ width: `${courseLessons.length > 0 ? (completedInCourse / courseLessons.length) * 100 : 0}%` }}
                                />
                              </div>
                              <span className="font-bold">%{courseLessons.length > 0 ? Math.round((completedInCourse / courseLessons.length) * 100) : 0}</span>
                            </div>

                            <button
                              onClick={() => {
                                if (courseLessons.length > 0) {
                                  setSelectedCourse(c);
                                  setSelectedLesson(courseLessons[0]);
                                } else {
                                  alert("Bu kurs için henüz yönetici tarafından bir ders yüklenmedi. Yönetici Paneline geçip hızlıca canlı ders ekleyebilirsiniz!");
                                }
                              }}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer"
                            >
                              <span>Kursa Katıl</span>
                              <ChevronRight size={13} />
                            </button>
                          </div>
                        </div>
                      );
                    })}

                    {displayedCourses.length === 0 && (
                      <div className="col-span-2 bg-slate-900 border border-dashed border-slate-800 p-12 rounded-2xl text-center text-xs text-slate-500">
                        <span>Bu kategori altında henüz kurs tanımlanmadı.</span>
                        <p className="mt-2 text-slate-400">Yönetici switcher'ı aktif hale getirerek dilediğiniz kategoride hızlıca kurslar kurabilirsiniz!</p>
                      </div>
                    )}
                  </div>

                </div>
              ) : (
                // Course Detail & Active Lesson detail visualizer
                <div className="space-y-4">
                  <div className="flex justify-between items-center select-none">
                    <button
                      onClick={() => { setSelectedCourse(null); setSelectedLesson(null); }}
                      className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1"
                    >
                      <span>← Kurslar Listesine Dön</span>
                    </button>

                    <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest font-mono">
                      {selectedCourse.title}
                    </span>
                  </div>

                  {selectedLesson && (
                    <LessonDetail
                      lesson={selectedLesson}
                      course={selectedCourse}
                      allLessonsInCourse={lessons.filter(l => l.courseId === selectedCourse.id)}
                      currentUser={currentUser}
                      onSelectLesson={setSelectedLesson}
                      onLessonCompleted={handleLessonCompleted}
                      onPuzzleSolved={handlePuzzleSolved}
                      boardTheme={boardTheme}
                      onLoadFamousGameSearch={handleLoadFamousGameSearch}
                    />
                  )}
                </div>
              )}

            </div>
          )}


          {/* FAMOUS OPENINGS ANALYTICS PAGE (Req 9, 10, 11) */}
          {activeTab === 'famous-g' && (
            <div className="space-y-4">
              <div className="p-5 bg-gradient-to-r from-indigo-950/20 to-slate-900 border border-slate-800 rounded-xl space-y-2">
                <h2 className="text-base font-extrabold text-white flex items-center gap-1.5">
                  <Sparkles size={16} className="text-indigo-400" />
                  <span>AI Usta Oyun Çözümleme Konsolu (Mükemmel Eğitim)</span>
                </h2>
                <p className="text-xs text-slate-400">
                  Otomatik modda efsane oyunları geriye yaslanıp dinleyin. Manüel modda ise hamleleri tek tek sürün; eğer tarihi varyantların dışına çıkıp kendi hamlenizi oynamak isterseniz, Gemini AI o hamlenin neden sakıncalı olduğunu anında analiz edip koçluk yapacaktır!
                </p>
              </div>

              <FamousGamesAnalysis boardTheme={boardTheme} />
            </div>
          )}


          {/* EXTERNAL RECENT GAMES IMPORT PANEL (Req 14) */}
          {activeTab === 'import-g' && (
            <div className="space-y-4">
              <ExternalImport boardTheme={boardTheme} />
            </div>
          )}


          {/* PROGRESS MONITORING PANEL (Req 3) */}
          {activeTab === 'progress' && (
            <div className="space-y-6">
              <ProgressTracker
                currentUser={currentUser}
                lessons={lessons}
                ageGroup={ageGroup}
              />

              {/* Achievements listing */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-slate-900/40 p-5 rounded-xl border border-slate-850 space-y-2">
                  <div className="text-indigo-400 font-bold text-sm">🧩 Çözülen Bulmaca Sayısı</div>
                  <div className="text-3xl font-black">{currentUser.completedPuzzles.length} Adet</div>
                  <p className="text-xs text-slate-500 leading-relaxed">Etkileşimli pratik sorularını hatasız çözerek kazandığınız ünvan kartları.</p>
                </div>
                
                <div className="bg-slate-900/40 p-5 rounded-xl border border-slate-850 space-y-2">
                  <div className="text-emerald-400 font-bold text-sm">💡 Çalışılan Teorik Konular</div>
                  <div className="text-3xl font-black">{currentUser.completedLessons.length} Konsept</div>
                  <p className="text-xs text-slate-500 leading-relaxed">Ruy Lopez, İtalyan, Piyon sırları gibi bitirilen akademik satranç dersleri.</p>
                </div>

                <div className="bg-slate-900/40 p-5 rounded-xl border border-slate-850 space-y-2">
                  <div className="text-amber-500 font-bold text-sm">🔥 Günlük Seri Sıfatı</div>
                  <div className="text-3xl font-black">{currentUser.streak} GÜN</div>
                  <p className="text-xs text-slate-500 leading-relaxed">Akademiye üst üste giriş yapma seriniz. Seriyi kesintiye uğratmayın!</p>
                </div>
              </div>
            </div>
          )}


          {/* CMS CONTROLLER ADMIN PANEL (Req 4, 5, 6) */}
          {activeTab === 'admin' && currentUser.role === 'admin' && (
            <AdminPanel
              courses={courses}
              lessons={lessons}
              users={users}
              onUpdateCourses={setCourses}
              onUpdateLessons={setLessons}
              onUpdateUsers={setUsers}
            />
          )}

        </div>

      </div>

    </div>
  );
}
