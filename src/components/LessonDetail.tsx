import React, { useState, useEffect } from 'react';
import { Chess } from 'chess.js';
import { Lesson, Course, BoardTheme, User } from '../types';
import Chessboard from './Chessboard';
import { BookOpen, Video, Swords, HelpCircle, CheckCircle, ChevronRight, Play, Award, Sparkles } from 'lucide-react';

interface LessonDetailProps {
  lesson: Lesson;
  course: Course;
  allLessonsInCourse: Lesson[];
  currentUser: User;
  onSelectLesson: (lesson: Lesson) => void;
  onLessonCompleted: (lessonId: string, pointsEarned: number) => void;
  onPuzzleSolved: (lessonId: string, pointsEarned: number) => void;
  boardTheme: BoardTheme;
  onLoadFamousGameSearch: (gameTitle: string, moves: string[]) => void;
}

type LessonTab = 'info' | 'video' | 'games' | 'puzzle';

export default function LessonDetail({
  lesson,
  course,
  allLessonsInCourse,
  currentUser,
  onSelectLesson,
  onLessonCompleted,
  onPuzzleSolved,
  boardTheme,
  onLoadFamousGameSearch
}: LessonDetailProps) {
  const [activeTab, setActiveTab] = useState<LessonTab>('info');
  
  // Interactive puzzle helper states
  const [puzzleFen, setPuzzleFen] = useState<string>(lesson.puzzleFen);
  const [puzzleMovesPlayed, setPuzzleMovesPlayed] = useState<string[]>([]);
  const [puzzleCompleted, setPuzzleCompleted] = useState<boolean>(false);
  const [puzzleErrorMsg, setPuzzleErrorMsg] = useState<string | null>(null);
  const [puzzleHintVisible, setPuzzleHintVisible] = useState<boolean>(false);

  // Sync puzzle when lesson changes
  useEffect(() => {
    setPuzzleFen(lesson.puzzleFen);
    setPuzzleMovesPlayed([]);
    setPuzzleCompleted(currentUser.completedPuzzles.includes(lesson.id));
    setPuzzleErrorMsg(null);
    setPuzzleHintVisible(false);
  }, [lesson, currentUser]);

  const isCompleted = currentUser.completedLessons.includes(lesson.id);

  const handleMarkAsCompleted = () => {
    if (!isCompleted) {
      onLessonCompleted(lesson.id, 50); // Earn 50 points
    }
  };

  const handlePuzzleMove = (from: string, to: string) => {
    if (puzzleCompleted) return;

    const moveStr = `${from}${to}`;
    const nextIndex = puzzleMovesPlayed.length;
    const expectedMove = lesson.puzzleSolution[nextIndex];

    if (expectedMove && expectedMove === moveStr) {
      // Correct single move! Apply it to the FEN representation
      const engine = new Chess(puzzleFen);
      try {
        engine.move({ from, to });
        const nextFen = engine.fen();
        setPuzzleFen(nextFen);
        
        const nextPlayed = [...puzzleMovesPlayed, moveStr];
        setPuzzleMovesPlayed(nextPlayed);
        setPuzzleErrorMsg(null);

        // Check if entire puzzle solution is solved
        if (nextPlayed.length === lesson.puzzleSolution.length) {
          setPuzzleCompleted(true);
          onPuzzleSolved(lesson.id, 80); // Earn 80 points
        }
      } catch (err) {
        setPuzzleErrorMsg("Beklenmedik bir kural ihlali oluştu.");
      }
    } else {
      setPuzzleErrorMsg("Bu doğru hamle değil! İpucuna göz at veya tekrar dene.");
      setPuzzleHintVisible(true);
    }
  };

  const handleResetPuzzle = () => {
    setPuzzleFen(lesson.puzzleFen);
    setPuzzleMovesPlayed([]);
    setPuzzleErrorMsg(null);
    setPuzzleHintVisible(false);
    setPuzzleCompleted(currentUser.completedPuzzles.includes(lesson.id));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Sidebar - Lessons under the course */}
      <div className={`lg:col-span-1 p-4 rounded-xl border ${
        course.category === 'child'
          ? 'bg-amber-100/75 border-yellow-300'
          : 'bg-[#1E293B] border-slate-700/50 shadow-lg'
      }`}>
        <h3 className={`text-xs uppercase tracking-wider font-bold mb-3 ${
          course.category === 'child' ? 'text-amber-800' : 'text-slate-400 font-mono'
        }`}>
          📁 Kursun Diğer Bölümleri:
        </h3>
        <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
          {allLessonsInCourse.map(les => {
            const lesIsActive = les.id === lesson.id;
            const lesIsCompleted = currentUser.completedLessons.includes(les.id);
            return (
              <button
                key={les.id}
                onClick={() => onSelectLesson(les)}
                className={`w-full text-left p-2.5 rounded-lg text-xs font-semibold flex items-center justify-between gap-2 border transition-all cursor-pointer ${
                  lesIsActive
                    ? 'bg-indigo-600 text-white border-indigo-600 font-bold scale-102 shadow-md shadow-indigo-500/10'
                    : course.category === 'child'
                      ? 'bg-white hover:bg-yellow-200/50 border-yellow-200 text-amber-950'
                      : 'bg-slate-900/60 hover:bg-slate-800 border-slate-700/30 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="opacity-70 font-mono">⏱ {les.duration}</span>
                  <span className="line-clamp-1">{les.title}</span>
                </div>
                {lesIsCompleted && (
                  <CheckCircle size={14} className="text-emerald-400 shrink-0 fill-emerald-100/10" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Body - Active Lesson Details and Tabs */}
      <div className="lg:col-span-3 space-y-6">
        
        {/* Lesson Header */}
        <div className={`p-6 rounded-2xl border transition-all duration-300 ${
          course.category === 'child'
            ? 'bg-gradient-to-r from-amber-50 to-orange-50 border-4 border-yellow-300 text-amber-950 shadow-md'
            : 'bg-[#1E293B] border-slate-700/50 text-slate-100 shadow-md'
        }`}>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-widest font-bold font-mono opacity-80 block">
                {course.title}
              </span>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight mt-1 text-white">
                {lesson.title}
              </h2>
            </div>
            
            <div className="flex items-center gap-2 shrink-0">
              {isCompleted ? (
                <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-3 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5">
                  <CheckCircle size={16} className="fill-emerald-500/15" />
                  <span>Ders Başarıyla Tamamlandı!</span>
                </div>
              ) : (
                <button
                  onClick={handleMarkAsCompleted}
                  className="bg-emerald-600 hover:bg-emerald-750 text-white px-4 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1.5 transition-all scale-102 hover:scale-105 cursor-pointer shadow-md shadow-emerald-500/10"
                >
                  <Sparkles size={14} />
                  Dersi Bitir (+50 XP)
                </button>
              )}
            </div>
          </div>
          
          <p className="text-xs sm:text-sm mt-3 opacity-95 leading-relaxed font-sans font-medium text-slate-350">
            {lesson.description}
          </p>
        </div>

        {/* Tab Selection Headers - Subpill navigation implementation of Sleek style */}
        <div className={`p-1 rounded-xl flex flex-wrap gap-1 select-none ${
          course.category === 'child'
            ? 'bg-amber-100/50 border-yellow-200 border'
            : 'bg-slate-800/30 border border-slate-700/30'
        }`}>
          <button
            onClick={() => setActiveTab('info')}
            className={`py-2 px-4 rounded-lg text-xs font-extrabold flex items-center gap-2 tracking-tight transition-all shrink-0 cursor-pointer ${
              activeTab === 'info'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/15'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen size={14} />
            Konum Açıklaması
          </button>
          
          <button
            onClick={() => setActiveTab('video')}
            className={`py-2 px-4 rounded-lg text-xs font-extrabold flex items-center gap-2 tracking-tight transition-all shrink-0 cursor-pointer ${
              activeTab === 'video'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/15'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Video size={14} />
            Eğitsel Video
          </button>
          
          <button
            onClick={() => setActiveTab('games')}
            className={`py-2 px-4 rounded-lg text-xs font-extrabold flex items-center gap-2 tracking-tight transition-all shrink-0 cursor-pointer ${
              activeTab === 'games'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/15'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Swords size={14} />
            İlgili Maçlar ({lesson.exampleGames?.length || 0})
          </button>
          
          <button
            onClick={() => setActiveTab('puzzle')}
            className={`py-2 px-4 rounded-lg text-xs font-extrabold flex items-center gap-2 tracking-tight transition-all shrink-0 cursor-pointer ${
              activeTab === 'puzzle'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/15'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <HelpCircle size={14} />
            Uygulamalı Bulmaca
          </button>
        </div>

        {/* Tab 1: Written Explanation */}
        {activeTab === 'info' && (
          <div className="bg-[#1E293B] p-6 rounded-2xl border border-slate-700/50 space-y-4 shadow-md">
            <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
              <Award className="text-indigo-400" size={18} />
              <span>Ders Kılavuzu & Kritik Kurallar</span>
            </h3>
            
            {/* Break into paragraphs nicely */}
            <div className="text-slate-300 text-sm leading-relaxed space-y-3 font-medium whitespace-pre-wrap">
              {lesson.textExplanation}
            </div>
            
            {!isCompleted && (
              <div className="bg-indigo-950/20 border border-indigo-500/20 p-4 rounded-xl flex items-center justify-between gap-4 mt-6">
                <span className="text-xs text-indigo-300">
                  Bu teorik içeriği tamamen okuyup anladıysanız ders puanınızı kazanmak için işaretleyin!
                </span>
                <button
                  onClick={handleMarkAsCompleted}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg text-xs font-bold shrink-0 cursor-pointer shadow-md shadow-indigo-500/10"
                >
                  Okudum, Tamamla
                </button>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Embedded Chess Video Lesson */}
        {activeTab === 'video' && (
          <div className="bg-[#1E293B] p-6 rounded-2xl border border-slate-700/50 space-y-4 shadow-md">
            <div className="aspect-video w-full max-w-3xl mx-auto rounded-xl overflow-hidden border border-slate-700/45 bg-black">
              {lesson.videoUrl ? (
                <iframe
                  src={lesson.videoUrl}
                  title={lesson.videoTitle}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-slate-500">
                  <span>Bu ders için video ders kaydı hazırlık aşamasındadır.</span>
                </div>
              )}
            </div>
            <div className="max-w-3xl mx-auto">
              <h4 className="text-sm font-bold text-slate-100">
                🎥 {lesson.videoTitle || 'Eğitsel Görsel Anlatım'}
              </h4>
              <p className="text-xs text-slate-400 mt-2">
                Ders videolarımızı izleyerek taktik konum taş hareketlerini görsel olarak beyninize kazıyın.
              </p>
            </div>
          </div>
        )}

        {/* Tab 3: Example Games Related to Chapter */}
        {activeTab === 'games' && (
          <div className="bg-[#1E293B] p-6 rounded-2xl border border-slate-700/50 space-y-4 shadow-md">
            <h3 className="text-sm font-bold text-slate-100">
              Bu Açılışa Ait Tarihi Usta Maçları:
            </h3>

            {lesson.exampleGames && lesson.exampleGames.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {lesson.exampleGames.map((game, idx) => (
                  <div key={idx} className="bg-slate-900/60 p-4 border border-slate-700/40 rounded-xl flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-center text-xs opacity-60">
                        <span>Tarihi Kayıt</span>
                        <span className="font-bold text-yellow-500">{game.result}</span>
                      </div>
                      
                      <h4 className="text-sm font-extrabold text-slate-100 mt-2">
                        {game.title}
                      </h4>
                      <p className="text-xs text-slate-400 mt-1">
                        White: <span className="text-slate-200 font-semibold">{game.white}</span> • Black: <span className="text-slate-200 font-semibold">{game.black}</span>
                      </p>
                      
                      {game.description && (
                        <p className="text-xs text-slate-500 mt-2 line-clamp-3 leading-relaxed">
                          {game.description}
                        </p>
                      )}
                    </div>

                    <button
                      onClick={() => onLoadFamousGameSearch(game.title, game.moves)}
                      className="mt-4 w-full bg-indigo-600/10 hover:bg-indigo-600/35 border border-indigo-500/25 py-2 rounded-lg text-xs font-bold text-indigo-300 flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Play size={12} />
                      Bu Oyunu AI İle Canlı Çözümle
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-xs text-slate-500">
                Bu başlık için örnek tarihi oyun listesi bulunmamaktadır.
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Interactive Puzzle Module */}
        {activeTab === 'puzzle' && (
          <div className="bg-[#1E293B] p-6 rounded-2xl border border-slate-700/50 shadow-md">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              
              {/* Chessboard for puzzle solving */}
              <div className="flex justify-center">
                <Chessboard
                  fen={puzzleFen}
                  onMove={handlePuzzleMove}
                  playable={!puzzleCompleted}
                  theme={boardTheme}
                  highlightedSquares={[]}
                  lastMove={null}
                />
              </div>

              {/* Puzzle descriptions and victory feedback */}
              <div className="space-y-4">
                <span className="text-xs uppercase tracking-wider font-mono bg-purple-500/10 text-purple-400 border border-purple-500/20 px-2.5 py-1 rounded-md">
                  ♟️ İnteraktif Bulmaca Sınavı
                </span>
                
                <h3 className="text-lg font-bold text-white">
                  {lesson.puzzleTitle || 'Ders Sonu Pratik Testi'}
                </h3>

                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Tahtadaki taş dizilimini inceleyin ve bu dersle ilişkili olan doğru taktik hamleyi yapın. Yanlış hamle yaparsanız dert etmeyin, tekrar sıfırlayabilirsiniz!
                </p>

                {/* Hints and Error states */}
                {puzzleHintVisible && (
                  <div className="bg-amber-500/5 border border-amber-500/20 p-3 rounded-lg text-xs text-amber-300 space-y-1 animate-pulse">
                    <span className="font-bold">💡 Antrenör Alparslan'dan İpucu:</span>
                    <p>{lesson.puzzleHint}</p>
                  </div>
                )}

                {puzzleErrorMsg && (
                  <p className="text-xs text-rose-450 font-medium bg-rose-500/10 p-2.5 rounded-lg border border-rose-500/20">
                    ⚠️ {puzzleErrorMsg}
                  </p>
                )}

                {/* Victory Banner */}
                {puzzleCompleted ? (
                  <div className="bg-emerald-500/10 border-2 border-dashed border-emerald-500/30 p-4 rounded-xl text-center space-y-2 animate-bounce">
                    <span className="text-2xl">🎉</span>
                    <h4 className="text-sm font-black text-emerald-400">Tebrikler! Bulmaca Çözüldü!</h4>
                    <span className="text-xs text-slate-400 block font-mono">Hesabınıza +80 XP eklendi!</span>
                    <button
                      onClick={handleResetPuzzle}
                      className="text-xs text-indigo-400 hover:text-indigo-300 underline font-semibold cursor-pointer"
                    >
                      Yeniden Oyna
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <button
                      onClick={handleResetPuzzle}
                      className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-bold cursor-pointer"
                    >
                      Tahtayı Sıfırla
                    </button>
                    {!puzzleHintVisible && (
                      <button
                        onClick={() => setPuzzleHintVisible(true)}
                        className="px-3.5 py-1.5 bg-indigo-950/40 hover:bg-indigo-900/40 text-indigo-400 rounded-lg text-xs font-bold cursor-pointer"
                      >
                        İpucu Göster
                      </button>
                    )}
                  </div>
                )}
                
                {/* Visual Moves count played */}
                <div className="pt-2">
                  <span className="text-[10px] text-slate-500 block font-mono">
                    Doğru Yapılan Hamle Zinciri: {puzzleMovesPlayed.length} / {lesson.puzzleSolution.length}
                  </span>
                </div>

              </div>

            </div>
          </div>
        )}

      </div>

    </div>
  );
}
