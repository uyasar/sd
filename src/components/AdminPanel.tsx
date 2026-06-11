import React, { useState } from 'react';
import { Course, Lesson, User, ExampleGame } from '../types';
import { Plus, Edit2, Trash2, Users, BookOpen, Crown, Check, AlertCircle, Save, Info, RefreshCw } from 'lucide-react';

interface AdminPanelProps {
  courses: Course[];
  lessons: Lesson[];
  users: User[];
  onUpdateCourses: (courses: Course[]) => void;
  onUpdateLessons: (lessons: Lesson[]) => void;
  onUpdateUsers: (users: User[]) => void;
}

type AdminTab = 'courses' | 'lessons' | 'users';

export default function AdminPanel({
  courses,
  lessons,
  users,
  onUpdateCourses,
  onUpdateLessons,
  onUpdateUsers
}: AdminPanelProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>('courses');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // EDITING / CREATING FORM STATES
  const [editingCourse, setEditingCourse] = useState<Partial<Course> | null>(null);
  const [editingLesson, setEditingLesson] = useState<Partial<Lesson> | null>(null);
  const [editingUser, setEditingUser] = useState<Partial<User> | null>(null);

  const [exampleGamesList, setExampleGamesList] = useState<ExampleGame[]>([]);
  const [newGameForm, setNewGameForm] = useState<Partial<ExampleGame>>({
    title: '', white: '', black: '', result: '1-0', moves: []
  });

  const showFeedback = (type: 'success' | 'error', message: string) => {
    if (type === 'success') {
      setSuccessMsg(message);
      setErrorMsg(null);
    } else {
      setErrorMsg(message);
      setSuccessMsg(null);
    }
    setTimeout(() => {
      setSuccessMsg(null);
      setErrorMsg(null);
    }, 4500);
  };

  // ----------------------------------------
  // COURSE OPERATIONS (CRUD)
  // ----------------------------------------
  const handleAddNewCourse = () => {
    setEditingCourse({
      id: 'c_' + Date.now(),
      title: '',
      description: '',
      category: 'adult',
      difficulty: 'Başlangıç',
      icon: 'BookOpen'
    });
  };

  const handleSaveCourse = () => {
    const c = editingCourse;
    if (!c || !c.title || !c.description) {
      showFeedback('error', 'Lütfen tüm zorunlu alanları (Başlık ve Açıklama) doldurun.');
      return;
    }

    const exists = courses.some(item => item.id === c.id);
    let updated: Course[];

    if (exists) {
      updated = courses.map(item => item.id === c.id ? (c as Course) : item);
      showFeedback('success', 'Kurs başarıyla güncellendi.');
    } else {
      updated = [...courses, c as Course];
      showFeedback('success', 'Yaratıcı yeni kurs başarıyla eklendi.');
    }

    onUpdateCourses(updated);
    setEditingCourse(null);
  };

  const handleDeleteCourse = (id: string) => {
    if (window.confirm("Bu kursu ve buna bağlı tüm dersleri silmek istediğinizden emin misiniz?")) {
      const updatedCourses = courses.filter(item => item.id !== id);
      const updatedLessons = lessons.filter(item => item.courseId !== id);
      onUpdateCourses(updatedCourses);
      onUpdateLessons(updatedLessons);
      showFeedback('success', 'Kurs ve bağlı dersler başarıyla silindi.');
    }
  };

  // ----------------------------------------
  // LESSON OPERATIONS (CRUD)
  // ----------------------------------------
  const handleAddNewLesson = () => {
    setEditingLesson({
      id: 'l_' + Date.now(),
      courseId: courses[0]?.id || '',
      title: '',
      description: '',
      duration: '15 Dakika',
      textExplanation: '',
      videoUrl: 'https://www.youtube.com/embed/S26X47aP7_0',
      videoTitle: 'Eğitici Video Analizi',
      exampleGames: [],
      puzzleFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      puzzleSolution: [],
      puzzleTitle: 'Pratik Soru Bulmacası',
      puzzleHint: 'Hamle sırası kimdeyse en mantıklı taş gelişimini seçin.'
    });
    setExampleGamesList([]);
  };

  const handleEditLesson = (les: Lesson) => {
    setEditingLesson(les);
    setExampleGamesList(les.exampleGames || []);
  };

  const handleAddGameToLesson = () => {
    if (!newGameForm.title || !newGameForm.white || !newGameForm.black || !newGameForm.moves) {
      showFeedback('error', 'Lütfen maç başlığı, oyuncular ve hamleleri (virgülle ayırarak) doldurun.');
      return;
    }

    const movesStr = (newGameForm.moves as any) || '';
    const movesArr = typeof movesStr === 'string' 
      ? movesStr.split(',').map((m: string) => m.trim()).filter((m: string) => m !== '') 
      : movesStr;

    const gameToAdd: ExampleGame = {
      title: newGameForm.title,
      white: newGameForm.white,
      black: newGameForm.black,
      result: newGameForm.result || '1-0',
      pgn: '',
      moves: movesArr,
      description: newGameForm.description || ''
    };

    const updatedGames = [...exampleGamesList, gameToAdd];
    setExampleGamesList(updatedGames);
    setEditingLesson(prev => prev ? { ...prev, exampleGames: updatedGames } : null);

    setNewGameForm({ title: '', white: '', black: '', result: '1-0', moves: [] });
    showFeedback('success', 'Örnek oyun derse geçici olarak eklendi. Kaydetmeyi unutmayın!');
  };

  const handleSaveLesson = () => {
    const l = editingLesson;
    if (!l || !l.title || !l.textExplanation || !l.courseId) {
      showFeedback('error', 'Lütfen ders adı, bağlı oldu kurs ve açıklama metnini doldurun.');
      return;
    }

    const exists = lessons.some(item => item.id === l.id);
    let updated: Lesson[];

    const finalLesson: Lesson = {
      ...(l as Lesson),
      exampleGames: exampleGamesList
    };

    if (exists) {
      updated = lessons.map(item => item.id === l.id ? finalLesson : item);
      showFeedback('success', 'Ders başarıyla güncellendi.');
    } else {
      updated = [...lessons, finalLesson];
      showFeedback('success', 'Yeni satranç dersi başarıyla eklendi.');
    }

    onUpdateLessons(updated);
    setEditingLesson(null);
    setExampleGamesList([]);
  };

  const handleDeleteLesson = (id: string) => {
    if (window.confirm("Bu dersi silmek istediğinizden emin misiniz?")) {
      const updated = lessons.filter(item => item.id !== id);
      onUpdateLessons(updated);
      showFeedback('success', 'Satranç dersi silindi.');
    }
  };

  // ----------------------------------------
  // USER OPERATIONS (CRUD)
  // ----------------------------------------
  const handleAddNewUser = () => {
    setEditingUser({
      id: 'u_' + Date.now(),
      name: '',
      role: 'student',
      ageGroup: 'adult',
      completedLessons: [],
      completedPuzzles: [],
      points: 100,
      streak: 1,
      createdAt: new Date().toISOString().split('T')[0]
    });
  };

  const handleSaveUser = () => {
    const u = editingUser;
    if (!u || !u.name) {
      showFeedback('error', 'Kullanıcı adı boş bırakılamaz.');
      return;
    }

    const exists = users.some(item => item.id === u.id);
    let updated: User[];

    if (exists) {
      updated = users.map(item => item.id === u.id ? (u as User) : item);
      showFeedback('success', 'Kullanıcı başarıyla güncellendi.');
    } else {
      updated = [...users, u as User];
      showFeedback('success', 'Yeni kullanıcı/öğrenci başarıyla oluşturuldu.');
    }

    onUpdateUsers(updated);
    setEditingUser(null);
  };

  const handleDeleteUser = (id: string) => {
    if (window.confirm("Bu kullanıcıyı kalıcı olarak silmek istiyor musunuz?")) {
      const updated = users.filter(item => item.id !== id);
      onUpdateUsers(updated);
      showFeedback('success', 'Kullanıcı hesabı silindi.');
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight text-white flex items-center gap-2">
            <Crown className="text-amber-500" />
            <span>Yönetim ve CMS Kontrol Paneli</span>
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Yönetici izinleri aktif. Canlı olarak veri ekleyip silebilir ve düzenleyebilirsiniz.
          </p>
        </div>

        {/* Global Action Feedbacks */}
        {successMsg && (
          <div className="bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 animate-pulse">
            <Check size={14} />
            <span>{successMsg}</span>
          </div>
        )}
        {errorMsg && (
          <div className="bg-rose-500/15 border border-rose-500/30 text-rose-400 px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 animate-bounce">
            <AlertCircle size={14} />
            <span>{errorMsg}</span>
          </div>
        )}
      </div>

      {/* Tabs list */}
      <div className="flex items-center gap-2 border-b border-slate-800 p-1 bg-slate-900/40 rounded-xl max-w-sm">
        <button
          onClick={() => { setActiveTab('courses'); setEditingCourse(null); }}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'courses' ? 'bg-indigo-600 text-white font-extrabold shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen size={14} />
          Kurslar ({courses.length})
        </button>
        <button
          onClick={() => { setActiveTab('lessons'); setEditingLesson(null); }}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'lessons' ? 'bg-indigo-600 text-white font-extrabold shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <RefreshCw size={14} />
          Dersler ({lessons.length})
        </button>
        <button
          onClick={() => { setActiveTab('users'); setEditingUser(null); }}
          className={`flex-1 py-2 text-xs font-semibold rounded-lg flex items-center justify-center gap-1.5 transition-all ${
            activeTab === 'users' ? 'bg-indigo-600 text-white font-extrabold shadow-sm' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users size={14} />
          Kullanıcılar ({users.length})
        </button>
      </div>

      {/* ---------------------------------------------------- */}
      // COURSES MANAGEMENT SECTION
      {/* ---------------------------------------------------- */}
      {activeTab === 'courses' && (
        <div className="space-y-6">
          {!editingCourse ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-slate-300">Sitede Yayınlanan Aktif Kurslar:</span>
                <button
                  onClick={handleAddNewCourse}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus size={14} />
                  Yeni Kurs Ekle
                </button>
              </div>

              {/* Courses Grid List */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {courses.map(c => (
                  <div key={c.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start gap-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          c.category === 'child' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/30' : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/25'
                        }`}>
                          {c.category === 'child' ? '🎈 Çocuk Kursu' : '♟ Yetişkin Kursu'}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500">{c.difficulty}</span>
                      </div>
                      <h4 className="text-base font-bold text-slate-50 mt-2">{c.title}</h4>
                      <p className="text-xs text-slate-400 mt-2 line-clamp-2">{c.description}</p>
                    </div>

                    <div className="flex justify-end gap-2 mt-4 border-t border-slate-800/60 pt-3">
                      <button
                        onClick={() => setEditingCourse(c)}
                        className="p-1 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                      >
                        <Edit2 size={12} />
                        Düzenle
                      </button>
                      <button
                        onClick={() => handleDeleteCourse(c.id)}
                        className="p-1 px-3 bg-rose-950/40 hover:bg-rose-900/50 text-rose-400 rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 size={12} />
                        Sil
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            // Course Editing / Creation Form
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-indigo-400">
                {courses.some(item => item.id === editingCourse.id) ? 'Kursa Ait Detayları Düzenle' : 'Yepyeni Bir Kurs Tasarla'}
              </h3>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Kurs Adı (Zorunlu)</label>
                  <input
                    type="text"
                    value={editingCourse.title || ''}
                    onChange={e => setEditingCourse({...editingCourse, title: e.target.value})}
                    placeholder="Ör: Vezir Gambiti Varyantları"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Hedef Kitle</label>
                    <select
                      value={editingCourse.category || 'adult'}
                      onChange={e => setEditingCourse({...editingCourse, category: e.target.value as 'child' | 'adult'})}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-2 text-xs text-white focus:outline-hidden"
                    >
                      <option value="child">🎈 Çocuklar İçin</option>
                      <option value="adult">♟ Yetişkinler İçin</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Zorluk Derecesi</label>
                    <select
                      value={editingCourse.difficulty || 'Başlangıç'}
                      onChange={e => setEditingCourse({...editingCourse, difficulty: e.target.value as any})}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-2 text-xs text-white focus:outline-hidden"
                    >
                      <option value="Başlangıç">Başlangıç</option>
                      <option value="Orta Seviye">Orta Seviye</option>
                      <option value="İleri Seviye">İleri Seviye</option>
                    </select>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1 font-sans">Kurs Açıklaması</label>
                <textarea
                  value={editingCourse.description || ''}
                  onChange={e => setEditingCourse({...editingCourse, description: e.target.value})}
                  placeholder="Kursun amacını ve hedeflediği teorileri detaylıca aktarın..."
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden"
                />
              </div>

              <div className="flex gap-2 justify-end pt-2 border-t border-slate-800/50">
                <button
                  onClick={() => setEditingCourse(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg text-xs font-medium cursor-pointer"
                >
                  İptal Et
                </button>
                <button
                  onClick={handleSaveCourse}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Save size={14} />
                  Değişiklikleri Kaydet
                </button>
              </div>
            </div>
          )}
        </div>
      )}


      {/* ---------------------------------------------------- */}
      // LESSONS MANAGEMENT SECTION
      {/* ---------------------------------------------------- */}
      {activeTab === 'lessons' && (
        <div className="space-y-6">
          {!editingLesson ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-slate-300">Yüklü Satranç Dersleri Kataloğu:</span>
                <button
                  onClick={handleAddNewLesson}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus size={14} />
                  Yeni Ders Ekle
                </button>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounder-xl divide-y divide-slate-800 overflow-hidden">
                {lessons.map(l => {
                  const parentCourse = courses.find(item => item.id === l.courseId);
                  return (
                    <div key={l.id} className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                            Ders ID: {l.id}
                          </span>
                          <span className="text-xs text-indigo-400 font-medium">
                            📁 {parentCourse ? parentCourse.title : 'Bağlantısız Kurs'}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-slate-50 mt-1">{l.title}</h4>
                        <p className="text-xs text-slate-400 mt-1 line-clamp-1">{l.description}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEditLesson(l)}
                          className="bg-slate-800 hover:bg-slate-700 text-xs px-2.5 py-1 text-slate-300 rounded flex items-center gap-1 cursor-pointer"
                        >
                          <Edit2 size={11} />
                          Düzenle
                        </button>
                        <button
                          onClick={() => handleDeleteLesson(l.id)}
                          className="bg-rose-950/20 hover:bg-rose-900/30 text-rose-400 text-xs px-2.5 py-1 rounded flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 size={11} />
                          Sil
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            // Lesson details edit form (Includes YouTube embeds, Puzzle, Example Game lists)
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-indigo-400">
                {lessons.some(item => item.id === editingLesson.id) ? 'Ders Detaylarını ve Taktiklerini Düzenle' : 'Yepyeni Bir Ders ve Bulmaca Kurgula'}
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Ders Başlığı</label>
                  <input
                    type="text"
                    value={editingLesson.title || ''}
                    onChange={e => setEditingLesson({...editingLesson, title: e.target.value})}
                    placeholder="Ör: Rok Atmanın Altın Kuralları"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Bağlı Olduğu Kurs</label>
                  <select
                    value={editingLesson.courseId || ''}
                    onChange={e => setEditingLesson({...editingLesson, courseId: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-2 text-xs text-white focus:outline-hidden"
                  >
                    {courses.map(itm => (
                      <option key={itm.id} value={itm.id}>{itm.title}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Kısa Tanıtım</label>
                <input
                  type="text"
                  value={editingLesson.description || ''}
                  onChange={e => setEditingLesson({...editingLesson, description: e.target.value})}
                  placeholder="Ders kartında görünecek çarpıcı tek cümle..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Ders Süresi</label>
                  <input
                    type="text"
                    value={editingLesson.duration || '15 Dakika'}
                    onChange={e => setEditingLesson({...editingLesson, duration: e.target.value})}
                    placeholder="Ör: 12 Dakika"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Video Embed Link (Vimeo / YouTube)</label>
                  <input
                    type="text"
                    value={editingLesson.videoUrl || ''}
                    onChange={e => setEditingLesson({...editingLesson, videoUrl: e.target.value})}
                    placeholder="Ör: https://www.youtube.com/embed/S26X47aP7_0"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Video Başlığı</label>
                  <input
                    type="text"
                    value={editingLesson.videoTitle || 'Eğitici Video Analizi'}
                    onChange={e => setEditingLesson({...editingLesson, videoTitle: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1">Ders Açıklama Metni (Öğrenci Kılavuzu - Zengin Text)</label>
                <textarea
                  value={editingLesson.textExplanation || ''}
                  onChange={e => setEditingLesson({...editingLesson, textExplanation: e.target.value})}
                  rows={4}
                  placeholder="Detaylı konum gelişim analizleri ve piyon stratejilerini yazın..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden font-sans"
                />
              </div>

              {/* PUZZLE DETAILS SETTINGS */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                <span className="text-xs font-bold text-indigo-400 block">🧩 İnteraktif Pratik Soru Bulmacası</span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Bulmaca Başlığı</label>
                    <input
                      type="text"
                      value={editingLesson.puzzleTitle || ''}
                      onChange={e => setEditingLesson({...editingLesson, puzzleTitle: e.target.value})}
                      placeholder="Ör: Son Sırada Çifte Koridor Taktif"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">İpucu / İkaz</label>
                    <input
                      type="text"
                      value={editingLesson.puzzleHint || ''}
                      onChange={e => setEditingLesson({...editingLesson, puzzleHint: e.target.value})}
                      placeholder="Ör: Veziriniz f7 karesindeki piyonu ezebilir mi?"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Kurulacak Tahta FEN Dizimi</label>
                    <input
                      type="text"
                      value={editingLesson.puzzleFen || ''}
                      onChange={e => setEditingLesson({...editingLesson, puzzleFen: e.target.value})}
                      placeholder="rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq -"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-hidden font-mono text-[11px]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-slate-400 mb-1">Çözüm Hamlesi (Ör: [ "e2e4" ] veya [ "f3e5" ])</label>
                    <input
                      type="text"
                      value={Array.isArray(editingLesson.puzzleSolution) ? editingLesson.puzzleSolution.join(",") : ''}
                      onChange={e => setEditingLesson({...editingLesson, puzzleSolution: e.target.value.split(",").filter(v => v !== '')})}
                      placeholder="e2e4, e7e5"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-300 focus:outline-hidden font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* ADDING SAMPLE GAME IN LESSON */}
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                <span className="text-xs font-bold text-indigo-400 block">📚 Derse Ait Örnek Oyunlar ({exampleGamesList.length})</span>
                
                {exampleGamesList.length > 0 && (
                  <div className="space-y-1.5 pb-2 border-b border-slate-800/60 max-h-36 overflow-y-auto">
                    {exampleGamesList.map((g, idx) => (
                      <div key={idx} className="bg-slate-900 p-2 rounded-lg flex justify-between items-center text-xs">
                        <div>
                          <span className="font-bold text-slate-200">{g.title}</span> 
                          <span className="text-[10px] text-slate-400 block">Beyaz: {g.white} vs Siyah: {g.black} ({g.result})</span>
                        </div>
                        <button
                          onClick={() => {
                            const updated = exampleGamesList.filter((_, i) => i !== idx);
                            setExampleGamesList(updated);
                            setEditingLesson(prev => prev ? { ...prev, exampleGames: updated } : null);
                          }}
                          className="text-rose-500 hover:text-rose-400 p-1 font-bold"
                        >
                          Kaldır
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <input
                    type="text"
                    placeholder="Maç Adı"
                    value={newGameForm.title || ''}
                    onChange={e => setNewGameForm({...newGameForm, title: e.target.value})}
                    className="bg-slate-900 border border-slate-800 p-1.5 rounded text-white"
                  />
                  <input
                    type="text"
                    placeholder="Beyaz Oyuncu"
                    value={newGameForm.white || ''}
                    onChange={e => setNewGameForm({...newGameForm, white: e.target.value})}
                    className="bg-slate-900 border border-slate-800 p-1.5 rounded text-white"
                  />
                  <input
                    type="text"
                    placeholder="Siyah Oyuncu"
                    value={newGameForm.black || ''}
                    onChange={e => setNewGameForm({...newGameForm, black: e.target.value})}
                    className="bg-slate-900 border border-slate-800 p-1.5 rounded text-white"
                  />
                  <select
                    value={newGameForm.result || '1-0'}
                    onChange={e => setNewGameForm({...newGameForm, result: e.target.value})}
                    className="bg-slate-900 border border-slate-800 p-1.5 rounded text-slate-300"
                  >
                    <option value="1-0">1-0</option>
                    <option value="0-1">0-1</option>
                    <option value="1/2-1/2">Beraberlik</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
                  <input
                    type="text"
                    placeholder="Hamleler (Ör: e4, e5, Nf3, Nc6)"
                    value={newGameForm.moves ? newGameForm.moves.toString() : ''}
                    onChange={e => setNewGameForm({...newGameForm, moves: e.target.value})}
                    className="col-span-1 sm:col-span-4 bg-slate-900 border border-slate-800 p-1.5 rounded text-white font-mono"
                  />
                  <button
                    onClick={handleAddGameToLesson}
                    className="bg-indigo-600/30 hover:bg-indigo-600/50 border border-indigo-500/30 text-indigo-300 font-bold p-1 px-2 rounded"
                  >
                    Geçici Ekle
                  </button>
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-2 border-t border-slate-800/50">
                <button
                  onClick={() => setEditingLesson(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg text-xs"
                >
                  İptal Et
                </button>
                <button
                  onClick={handleSaveLesson}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Save size={14} />
                  Dersi Kesin Kaydet
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ---------------------------------------------------- */}
      // USERS MANAGEMENT SECTION
      {/* ---------------------------------------------------- */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          {!editingUser ? (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold text-slate-300">Akademiye Kayıtlı Kullanıcılar:</span>
                <button
                  onClick={handleAddNewUser}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-3.5 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus size={14} />
                  Yeni Kullanıcı Ekle
                </button>
              </div>

              <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden divide-y divide-slate-800">
                {users.map(u => (
                  <div key={u.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-800 rounded-full text-indigo-400">
                        {u.role === 'admin' ? '🛡️' : '🎓'}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-50">{u.name}</h4>
                          <span className="text-[10px] bg-indigo-900/40 text-indigo-300 px-2 py-0.5 rounded-full uppercase">
                            {u.role}
                          </span>
                        </div>
                        <p className="text-xs text-slate-400 mt-1">
                          Puan: {u.points} XP • Günlük Seri: {u.streak} • Kategori: {u.ageGroup === 'child' ? '🎈 Çocuk' : '♟ Yetişkin'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setEditingUser(u)}
                        className="bg-slate-800 hover:bg-slate-700 text-xs px-2.5 py-1 text-slate-200 rounded cursor-pointer"
                      >
                        Düzenle
                      </button>
                      <button
                        onClick={() => handleDeleteUser(u.id)}
                        className="bg-rose-950/20 hover:bg-rose-900/30 text-rose-400 text-xs px-2.5 py-1 rounded cursor-pointer"
                      >
                        Sil
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            // User Edit form
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-indigo-400">
                {users.some(item => item.id === editingUser.id) ? 'Kullanıcı Hesap Bilgilerini Güncelle' : 'Yepyeni Bir Öğrenci / Yönetici Profili Kur'}
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 col-span-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Ad Soyad (Zorunlu)</label>
                  <input
                    type="text"
                    value={editingUser.name || ''}
                    onChange={e => setEditingUser({...editingUser, name: e.target.value})}
                    placeholder="Ör: Selin Soylu"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Rol</label>
                    <select
                      value={editingUser.role || 'student'}
                      onChange={e => setEditingUser({...editingUser, role: e.target.value as any})}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-2 text-xs text-white focus:outline-hidden"
                    >
                      <option value="student">🎓 Öğrenci</option>
                      <option value="admin">🛡️ Yönetici (Admin)</option>
                    </select>
                  </div>

                  <div className="col-span-2">
                    <label className="block text-xs font-semibold text-slate-400 mb-1">Kategori</label>
                    <select
                      value={editingUser.ageGroup || 'adult'}
                      onChange={e => setEditingUser({...editingUser, ageGroup: e.target.value as any})}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg px-2 py-2 text-xs text-white focus:outline-hidden"
                    >
                      <option value="child">🎈 Çocuk</option>
                      <option value="adult">♟ Yetişkin</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Mevcut XP Puanı</label>
                  <input
                    type="number"
                    value={editingUser.points || 0}
                    onChange={e => setEditingUser({...editingUser, points: parseInt(e.target.value) || 0})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Günlük Seri</label>
                  <input
                    type="number"
                    value={editingUser.streak || 0}
                    onChange={e => setEditingUser({...editingUser, streak: parseInt(e.target.value) || 0})}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="flex gap-2 justify-end pt-2 border-t border-slate-800/50">
                <button
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg text-xs font-medium cursor-pointer"
                >
                  İptal Et
                </button>
                <button
                  onClick={handleSaveUser}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Save size={14} />
                  Kaydet
                </button>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
