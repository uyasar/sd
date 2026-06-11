import React, { useState, useEffect, useRef } from 'react';
import { Chess } from 'chess.js';
import { ExampleGame, BoardTheme } from '../types';
import Chessboard from './Chessboard';
import { FAMOUS_OPENING_GAMES } from '../data/defaultData';
import { Play, Pause, ChevronLeft, ChevronRight, Sparkles, HelpCircle, AlertCircle, RotateCcw } from 'lucide-react';

interface FamousGamesAnalysisProps {
  boardTheme: BoardTheme;
}

export default function FamousGamesAnalysis({ boardTheme }: FamousGamesAnalysisProps) {
  const [selectedOpening, setSelectedOpening] = useState<string>('ruy-lopez');
  const [activeGame, setActiveGame] = useState<ExampleGame>(FAMOUS_OPENING_GAMES['ruy-lopez'][0]);
  
  // Game state engine
  const [chessInstance, setChessInstance] = useState<Chess>(new Chess());
  const [currentMoveIndex, setCurrentMoveIndex] = useState<number>(0);
  const [boardFen, setBoardFen] = useState<string>('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  const [lastMoveEvent, setLastMoveEvent] = useState<{ from: string; to: string } | null>(null);

  // Auto Narration Playback States
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const playbackTimer = useRef<NodeJS.Timeout | null>(null);

  // AI Commentary States
  const [overallAnalysis, setOverallAnalysis] = useState<string | null>(null);
  const [moveExplanation, setMoveExplanation] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Student Custom moves tracking (Deviations)
  const [deviationPlayed, setDeviationPlayed] = useState<boolean>(false);
  const [deviationExplanation, setDeviationExplanation] = useState<string | null>(null);

  // Initialize game board whenever game changes
  useEffect(() => {
    resetGame();
    // Pre-fetch overall game analysis
    fetchOverallGameAnalysis(activeGame);
  }, [activeGame]);

  // Handle Automatic mode step playback
  useEffect(() => {
    if (isPlaying) {
      playbackTimer.current = setInterval(() => {
        handleStepForward();
      }, 4500); // Step every 4.5 seconds
    } else {
      if (playbackTimer.current) {
        clearInterval(playbackTimer.current);
      }
    }

    return () => {
      if (playbackTimer.current) clearInterval(playbackTimer.current);
    };
  }, [isPlaying, currentMoveIndex]);

  const resetGame = () => {
    const freshChess = new Chess();
    setChessInstance(freshChess);
    setCurrentMoveIndex(0);
    setBoardFen(freshChess.fen());
    setLastMoveEvent(null);
    setIsPlaying(false);
    setDeviationPlayed(false);
    setDeviationExplanation(null);
    setMoveExplanation("Oyunun başlangıç konumu. Başlamak için ilerletin.");
  };

  const fetchOverallGameAnalysis = async (game: ExampleGame) => {
    setIsAiLoading(true);
    setAiError(null);
    try {
      const response = await fetch('/api/analyze-game', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: game.title,
          white: game.white,
          black: game.black,
          result: game.result,
          moves: game.moves
        })
      });
      const data = await response.json();
      if (response.ok) {
        setOverallAnalysis(data.analysis);
      } else {
        setAiError(data.error || "AI analizi getirilemedi.");
      }
    } catch (err) {
      console.error(err);
      setAiError("Sunucu bağlantısı kısıtlı. Konumsal taktik motoru devrede.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const fetchSingleMoveAnalysis = async (movesPlayed: string[], expected: string, actual: string, isDev: boolean) => {
    setIsAiLoading(true);
    try {
      const response = await fetch('/api/analyze-move', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          movesPlayed,
          expectedMove: expected,
          actualMove: actual,
          isDeviation: isDev
        })
      });
      const data = await response.json();
      if (response.ok) {
        if (isDev) {
          setDeviationExplanation(data.analysis);
        } else {
          setMoveExplanation(data.analysis);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleStepForward = () => {
    if (deviationPlayed) {
      // Cannot advance forward because we have custom deviations on board
      setIsPlaying(false);
      return;
    }

    if (currentMoveIndex >= activeGame.moves.length) {
      setIsPlaying(false); // Game finished
      return;
    }

    const nextMove = activeGame.moves[currentMoveIndex];
    const copyChess = new Chess(chessInstance.fen());
    try {
      const moveResult = copyChess.move(nextMove);
      if (moveResult) {
        setLastMoveEvent({ from: moveResult.from, to: moveResult.to });
        setBoardFen(copyChess.fen());
        setChessInstance(copyChess);
        
        const nextIdx = currentMoveIndex + 1;
        setCurrentMoveIndex(nextIdx);

        // Fetch move details
        const playedHistory = activeGame.moves.slice(0, nextIdx);
        fetchSingleMoveAnalysis(playedHistory, nextMove, nextMove, false);
      }
    } catch (err) {
      console.error("Invalid move iteration", err);
      setIsPlaying(false);
    }
  };

  const handleStepBackward = () => {
    if (deviationPlayed) {
      // Simply reset to the main game path at the current index
      setDeviationPlayed(false);
      setDeviationExplanation(null);
      
      const copyChess = new Chess();
      for (let i = 0; i < currentMoveIndex; i++) {
        copyChess.move(activeGame.moves[i]);
      }
      setChessInstance(copyChess);
      setBoardFen(copyChess.fen());
      return;
    }

    if (currentMoveIndex <= 0) return;

    const copyChess = new Chess();
    const prevIdx = currentMoveIndex - 1;
    
    // Replay up to the target index
    let lastMoveDetails = null;
    for (let i = 0; i < prevIdx; i++) {
      const move = copyChess.move(activeGame.moves[i]);
      if (i === prevIdx - 1) {
        lastMoveDetails = { from: move.from, to: move.to };
      }
    }

    setChessInstance(copyChess);
    setBoardFen(copyChess.fen());
    setLastMoveEvent(lastMoveDetails);
    setCurrentMoveIndex(prevIdx);
    setDeviationPlayed(false);
    setDeviationExplanation(null);
  };

  /**
   * If player attempts to play their OWN CUSTOM move on Chessboard:
   * We compare it against the expected historical game move.
   * If it matches -> We advance standard.
   * If it differs -> AI explains why this deviation is sub-optimal (Req 10).
   */
  const handleBoardMove = (from: string, to: string) => {
    if (currentMoveIndex >= activeGame.moves.length) return;

    // Check valid moves in current chessEngine context
    const testChess = new Chess(chessInstance.fen());
    try {
      const moveResult = testChess.move({ from, to });
      if (!moveResult) return; // illegal move according to standard chess rules

      // Check if it matches the book expectation
      const expectedMoveSymbol = activeGame.moves[currentMoveIndex];
      // To see if the algebraic symbols match, let's look at the made move's target symbol
      // But we can also compare with expected move by making it on another engine
      const referenceChess = new Chess(chessInstance.fen());
      const expectedMoveResult = referenceChess.move(expectedMoveSymbol);

      if (expectedMoveResult && expectedMoveResult.from === from && expectedMoveResult.to === to) {
        // Correct progression match!
        setLastMoveEvent({ from, to });
        setBoardFen(testChess.fen());
        setChessInstance(testChess);
        
        const nextIdx = currentMoveIndex + 1;
        setCurrentMoveIndex(nextIdx);
        setDeviationPlayed(false);

        const playedHistory = activeGame.moves.slice(0, nextIdx);
        fetchSingleMoveAnalysis(playedHistory, expectedMoveSymbol, expectedMoveSymbol, false);
      } else {
        // Player DEVIATED from the historical game!
        // Apply the move to the board representation so they see it
        setLastMoveEvent({ from, to });
        setBoardFen(testChess.fen());
        setChessInstance(testChess);
        setDeviationPlayed(true);

        // Call Gemini to explain why this deviation is incorrect
        const actualMoveSymbol = moveResult.san; // e.g. 'Nf3' or 'exf5'
        const currentHistory = activeGame.moves.slice(0, currentMoveIndex);
        
        fetchSingleMoveAnalysis(currentHistory, expectedMoveSymbol, actualMoveSymbol, true);
      }
    } catch (e) {
      console.warn("Player attempted illegal move:", e);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Selector of opening courses & famous games */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#1E293B] p-5 rounded-2xl border border-slate-700/50 shadow-md">
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1">Satranç Açılışı Seçin:</label>
          <select
            value={selectedOpening}
            onChange={e => {
              const openingVal = e.target.value;
              setSelectedOpening(openingVal);
              setActiveGame(FAMOUS_OPENING_GAMES[openingVal][0]);
            }}
            className="w-full bg-slate-900 border border-slate-700/50 rounded-lg p-2 text-xs text-white focus:outline-hidden"
          >
            <option value="ruy-lopez">🇪🇸 Ruy Lopez (İspanyol Açılışı)</option>
            <option value="sicilian-defense">🇮🇹 Sicilya Savunması</option>
            <option value="queen-gambit">👑 Vezir Gambiti</option>
            <option value="giuoco-piano">🏰 İtalyan Oyunu</option>
          </select>
        </div>

        <div className="col-span-2">
          <label className="block text-xs font-semibold text-slate-400 mb-1">Ünlü Maç:</label>
          <div className="flex gap-2">
            {FAMOUS_OPENING_GAMES[selectedOpening].map(g => (
              <button
                key={g.title}
                onClick={() => setActiveGame(g)}
                className={`text-xs p-2.5 rounded-lg border transition-all truncate flex-1 text-left cursor-pointer ${
                  activeGame.title === g.title
                    ? 'bg-indigo-600 border-indigo-500 text-white font-bold shadow-md shadow-indigo-500/10'
                    : 'bg-slate-900 border-slate-750 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                🎮 {g.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Analysis Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left column: Board & Controls */}
        <div className="lg:col-span-5 flex flex-col items-center gap-4">
          <Chessboard
            fen={boardFen}
            onMove={handleBoardMove}
            playable={currentMoveIndex < activeGame.moves.length}
            theme={boardTheme}
            highlightedSquares={[]}
            lastMove={lastMoveEvent}
          />

           {/* Interactive Player controls */}
          <div className="flex items-center gap-3 bg-slate-900/90 p-2.5 rounded-xl border border-slate-700/50 w-full max-w-lg justify-between select-none shadow-sm">
            
            <div className="flex items-center gap-1.5">
              <button
                onClick={resetGame}
                className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg cursor-pointer"
                title="Yeniden Başlat"
              >
                <RotateCcw size={16} />
              </button>

              <button
                onClick={handleStepBackward}
                disabled={currentMoveIndex <= 0}
                className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg disabled:opacity-35 cursor-pointer"
                title="Geri Hamle"
              >
                <ChevronLeft size={20} />
              </button>

              {/* Automatic Mode play button */}
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className={`p-2 px-3 rounded-lg font-bold flex items-center gap-1.5 transition-all border cursor-pointer ${
                  isPlaying 
                    ? 'bg-amber-500/10 text-amber-500 border border-amber-500/30' 
                    : 'bg-indigo-600/10 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600/20'
                }`}
                title={isPlaying ? "Otomatik modu duraklat" : "Otomatik AI Analiz Modunu başlat"}
              >
                {isPlaying ? <Pause size={15} /> : <Play size={15} />}
                <span className="text-xs">{isPlaying ? "Duraklat" : "Otomatik Mod"}</span>
              </button>

              <button
                onClick={handleStepForward}
                disabled={currentMoveIndex >= activeGame.moves.length || deviationPlayed}
                className="p-2 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg disabled:opacity-35 cursor-pointer"
                title="İleri Hamle"
              >
                <ChevronRight size={20} />
              </button>
            </div>

            <div className="text-right text-[10px] font-mono text-slate-500 pr-2">
              Hamle: {currentMoveIndex} / {activeGame.moves.length}
            </div>

          </div>

          {/* Deviation Alert Card */}
          {deviationPlayed && (
            <div className="bg-rose-500/10 border-2 border-dashed border-rose-500/30 p-4 rounded-xl text-left space-y-1.5 w-full max-w-lg">
              <div className="flex items-center gap-1.5 text-rose-450">
                <AlertCircle size={14} />
                <span className="text-xs font-bold">Kayıtlı Oyun Yolundan Saptınız!</span>
              </div>
              <p className="text-[11px] text-slate-450 leading-relaxed font-sans">
                Bu konumda tahtaya alternatif bir hamle yaptınız. Gemini AI Koçunuz, seçtiğiniz bu hamleyi anında analiz etmektedir! Bir önceki konuma dönmek için "Geri" tuşuna basabilir veya devam edebilirsiniz.
              </p>
            </div>
          )}

        </div>

        {/* Right column: Gemini AI narration log */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Main Info Game Card */}
          <div className="bg-[#1E293B] border border-slate-700/50 rounded-2xl p-6 shadow-md">
            <div className="flex justify-between items-start gap-4">
              <span className="text-[10px] bg-indigo-505/10 border border-indigo-500/20 text-indigo-400 font-mono px-2 py-0.5 rounded-full uppercase font-bold">
                Açılış Analiz Odası
              </span>
              <span className="text-xs font-bold font-mono text-emerald-400">{activeGame.result}</span>
            </div>
            
            <h3 className="text-base font-black text-white mt-3">
              {activeGame.title}
            </h3>

            <div className="flex items-center gap-6 mt-3 text-xs bg-slate-900/60 p-3 rounded-lg border border-slate-700/30">
              <div className="flex-1">
                <span className="text-slate-500 block text-[10px] uppercase font-mono mb-0.5">Beyaz Taşlar</span>
                <span className="text-white font-semibold">{activeGame.white}</span>
              </div>
              <div className="text-slate-500 font-black text-xs text-center select-none">VS</div>
              <div className="flex-1 text-right">
                <span className="text-slate-500 block text-[10px] uppercase font-mono mb-0.5">Siyah Taşlar</span>
                <span className="text-white font-semibold">{activeGame.black}</span>
              </div>
            </div>

            <p className="text-xs text-slate-300 mt-4 font-sans leading-relaxed">
              {activeGame.description}
            </p>
          </div>

          {/* Dynamic commentary box */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Live Move Commentary */}
            <div className="bg-[#1E293B] border border-slate-700/50 rounded-2xl p-5 flex flex-col justify-between min-h-48 relative overflow-hidden shadow-sm">
              <span className="text-[10px] font-extrabold text-slate-405 uppercase tracking-wider block mb-2 font-mono">
                ♟ Hamle Hamle AI Yorumu:
              </span>

              {isAiLoading ? (
                <div className="flex flex-col items-center justify-center h-28 space-y-2">
                  <div className="w-5 h-5 border-t-2 border-indigo-500 rounded-full animate-spin" />
                  <span className="text-[10px] text-slate-405 font-mono">AI Coach düşünüyor...</span>
                </div>
              ) : deviationPlayed ? (
                <p className="text-xs text-rose-400 leading-relaxed font-semibold whitespace-pre-line animate-fade-in">
                  {deviationExplanation || "Antrenör Alparslan bu saptırmayı hesaplıyor..."}
                </p>
              ) : (
                <p className="text-xs text-slate-300 leading-relaxed font-sans whitespace-pre-line animate-fade-in">
                  {moveExplanation}
                </p>
              )}

              {/* Next move indicator */}
              {!deviationPlayed && currentMoveIndex < activeGame.moves.length && (
                <div className="border-t border-slate-700/50 pt-2.5 mt-4 flex justify-between items-center text-[10px] font-mono text-slate-500">
                  <span>Beklenen Hamle:</span>
                  <span className="font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded">{activeGame.moves[currentMoveIndex]}</span>
                </div>
              )}
            </div>

            {/* Overall Strategic Game Narrative */}
            <div className="bg-[#1E293B] border border-slate-700/50 rounded-2xl p-5 flex flex-col min-h-48 shadow-sm">
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider block mb-2 flex items-center gap-1 font-mono">
                <Sparkles size={11} />
                Genel Oyun Analizi:
              </span>
              
              {isAiLoading && !overallAnalysis ? (
                <div className="flex flex-col items-center justify-center h-28 space-y-2 flex-grow">
                  <div className="w-5 h-5 border-t-2 border-amber-500 rounded-full animate-spin" />
                  <span className="text-[10px] text-slate-400 font-mono">AI Analist okuyor...</span>
                </div>
              ) : aiError ? (
                <div className="text-xs text-amber-550 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 leading-relaxed flex-grow flex items-center gap-1.5 font-medium">
                  <AlertCircle size={14} className="shrink-0 text-amber-500" />
                  <span>{aiError}</span>
                </div>
              ) : (
                <div className="text-xs text-slate-305 leading-relaxed font-sans flex-grow overflow-y-auto max-h-56 pr-1 whitespace-pre-wrap">
                  {overallAnalysis}
                </div>
              )}
            </div>

          </div>

          {/* Help hint */}
          <div className="text-[10px] text-slate-450 border border-slate-750 flex items-center gap-1.5 bg-slate-900/60 p-2.5 rounded-lg font-medium">
            <HelpCircle size={12} className="text-indigo-400" />
            <span>Kayıtlı oyundaki beklentinin dışına çıkarak tahtada kendi hamlenizi oynamayı deneyin, AI nedenini derhal analiz etsin!</span>
          </div>

        </div>

      </div>

    </div>
  );
}
