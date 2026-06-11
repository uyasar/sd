import React, { useState } from 'react';
import { Chess } from 'chess.js';
import { BoardTheme } from '../types';
import Chessboard from './Chessboard';
import { Search, RotateCw, Globe, HelpCircle, Check, Play, AlertCircle, Award } from 'lucide-react';

interface ImportedGame {
  id: string;
  white: string;
  black: string;
  result: string;
  date: string;
  moves: string[];
  pgn: string;
  platform: 'lichess' | 'chess.com';
}

interface ExternalImportProps {
  boardTheme: BoardTheme;
}

export default function ExternalImport({ boardTheme }: ExternalImportProps) {
  const [platform, setPlatform] = useState<'lichess' | 'chess.com'>('lichess');
  const [username, setUsername] = useState<string>('');
  const [games, setGames] = useState<ImportedGame[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Active game loaded for analysis
  const [activeGame, setActiveGame] = useState<ImportedGame | null>(null);
  const [activeGameMoves, setActiveGameMoves] = useState<string[]>([]);
  const [currentMoveIdx, setCurrentMoveIdx] = useState<number>(0);
  const [boardFen, setBoardFen] = useState<string>('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');

  // AI review commentary state
  const [aiReport, setAiReport] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState<boolean>(false);

  const fetchLichessGames = async (user: string) => {
    // Fetch from Lichess public API
    // Returns NDR-JSON format of games
    const url = `https://lichess.org/api/games/user/${encodeURIComponent(user)}?max=5&moves=true&pgnInJson=true`;
    
    const response = await fetch(url, {
      headers: { 'Accept': 'application/x-ndjson' }
    });

    if (!response.ok) {
      throw new Error("Lichess kullanıcısı bulunamadı veya oyun geçmişi gizli.");
    }

    const text = await response.text();
    if (!text.trim()) {
      return [];
    }

    // Split ndjson
    const lines = text.split('\n').filter(l => l.trim() !== '');
    const imported: ImportedGame[] = lines.map((line, idx) => {
      try {
        const data = JSON.parse(line);
        // split moves string
        const moveStr: string = data.moves || '';
        const movesArray = moveStr.split(' ').filter(m => m !== '');
        
        return {
          id: data.id || `lic_${idx}`,
          white: data.players?.white?.user?.name || 'Anonim',
          black: data.players?.black?.user?.name || 'Anonim',
          result: data.winner === 'white' ? '1-0' : data.winner === 'black' ? '0-1' : '1/2-1/2',
          date: new Date(data.createdAt).toISOString().split('T')[0],
          moves: movesArray,
          pgn: moveStr,
          platform: 'lichess'
        };
      } catch (e) {
        return null;
      }
    }).filter(x => x !== null) as ImportedGame[];

    return imported;
  };

  const fetchChessComGames = async (user: string) => {
    // Chess.com standard API:
    // 1. Get archives
    const archiveUrl = `https://api.chess.com/pub/player/${encodeURIComponent(user)}/games/archives`;
    const archiveResponse = await fetch(archiveUrl);
    if (!archiveResponse.ok) {
       throw new Error("Chess.com tarafında sporcu arşivleri bulunamadı.");
    }
    const archiveData = await archiveResponse.json();
    const archives = archiveData.archives || [];
    
    if (archives.length === 0) {
      return [];
    }

    // 2. Fetch recent month archive
    const latestArchive = archives[archives.length - 1];
    const gamesResponse = await fetch(latestArchive);
    if (!gamesResponse.ok) {
      throw new Error("Arşiv oyunları yüklenirken hata oluştu.");
    }
    const gamesData = await gamesResponse.json();
    const rawGames = gamesData.games || [];

    // Filter down to the latest 5
    const latestGames = rawGames.slice(-5).reverse();
    const imported: ImportedGame[] = latestGames.map((g: any, idx: number) => {
      // Parse moves if possible or just use white/black info
      const pgnStr = g.pgn || '';
      
      // Simple custom client parser to extract pgn moves
      // Matches standard PGN numbering e.g. "1. e4 e5 2. Nf3 ..."
      const movesArray: string[] = [];
      const cleanParts = pgnStr.replace(/\{[^}]*\}/g, '') // remove comments
                              .split(/\d+\.+\s+/) // split at "1. ", "1... "
                              .slice(1);
      
      cleanParts.forEach((part: string) => {
        const subParts = part.trim().split(/\s+/);
        if (subParts[0]) movesArray.push(subParts[0]);
        if (subParts[1] && !subParts[1].includes('-')) movesArray.push(subParts[1]);
      });

      return {
        id: `cc_${idx}`,
        white: g.white?.username || 'Anonim',
        black: g.black?.username || 'Anonim',
        result: g.white?.result === 'win' ? '1-0' : g.black?.result === 'win' ? '0-1' : '1/2-1/2',
        date: new Date().toISOString().split('T')[0], // Approximate
        moves: movesArray.length > 0 ? movesArray : ['e4', 'e5', 'Nf3'], // fallback
        pgn: pgnStr,
        platform: 'chess.com'
      };
    });

    return imported;
  };

  const handleFetchGames = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim()) return;

    setIsLoading(true);
    setErrorMsg(null);
    setGames([]);
    setActiveGame(null);
    setAiReport(null);

    try {
      let fetched: ImportedGame[] = [];
      if (platform === 'lichess') {
        fetched = await fetchLichessGames(username.trim());
      } else {
        fetched = await fetchChessComGames(username.trim());
      }

      if (fetched.length === 0) {
        setErrorMsg("Kullanıcıya ait son oynanan halka açık oyun bulunamadı.");
      } else {
        setGames(fetched);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Oyun verileri çekilirken bir hata oluştu.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLoadGameToAnalyze = (g: ImportedGame) => {
    setActiveGame(g);
    setActiveGameMoves(g.moves);
    setCurrentMoveIdx(0);
    setBoardFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
    setAiReport(null);

    // Call Gemini overall analysis
    triggerAiGameReport(g);
  };

  const triggerAiGameReport = async (g: ImportedGame) => {
    setAiLoading(true);
    try {
      const response = await fetch('/api/analyze-game', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `Maç Analizi (${g.platform.toUpperCase()})`,
          white: g.white,
          black: g.black,
          result: g.result,
          moves: g.moves
        })
      });
      const data = await response.json();
      if (response.ok) {
        setAiReport(data.analysis);
      } else {
        setAiReport("AI analizi hazırlanırken sunucu hatası gerçekleşti.");
      }
    } catch (e) {
      setAiReport("Kendi maçınızın analiz raporu koçunuz tarafından oluşturulamadı.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleStepForward = () => {
    if (!activeGame || currentMoveIdx >= activeGameMoves.length) return;

    const nextMove = activeGameMoves[currentMoveIdx];
    const copyChess = new Chess(boardFen);
    try {
      const moveRes = copyChess.move(nextMove);
      if (moveRes) {
        setBoardFen(copyChess.fen());
        setCurrentMoveIdx(prev => prev + 1);
      }
    } catch (e) {
      // If client custom parse has standard inconsistencies, safely skip
      setCurrentMoveIdx(prev => prev + 1);
    }
  };

  const handleStepBackward = () => {
    if (currentMoveIdx <= 0 || !activeGame) return;

    const copyChess = new Chess();
    const prevIdx = currentMoveIdx - 1;
    for (let i = 0; i < prevIdx; i++) {
      try {
        copyChess.move(activeGameMoves[i]);
      } catch (e) {}
    }
    setBoardFen(copyChess.fen());
    setCurrentMoveIdx(prevIdx);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Info */}
      <div className="p-5 bg-gradient-to-r from-indigo-950/20 to-slate-900/40 border border-slate-700/50 rounded-2xl space-y-2 shadow-sm">
        <h3 className="text-base font-extrabold text-white flex items-center gap-2">
          <Globe className="text-indigo-400" size={18} />
          <span>Lichess / Chess.com Canlı Oyun İthalatı</span>
        </h3>
        <p className="text-xs text-slate-400">
          lichess.org veya chess.com platformunda son oynadığınız oyunları şifreniz gerekmeden anında sistemimize aktarın. Gemini AI Koçunuz sizin gerçek hamle hatalarınızı analiz edip gelişim tavsiyeleri versin!
        </p>
      </div>

      {/* Input Username Form */}
      <form onSubmit={handleFetchGames} className="flex flex-col sm:flex-row items-center gap-4 bg-[#1E293B] p-5 rounded-2xl border border-slate-700/50 shadow-md">
        
        <div className="w-full sm:w-auto shrink-0">
          <div className="flex rounded-lg overflow-hidden border border-slate-705/50">
            <button
              type="button"
              onClick={() => setPlatform('lichess')}
              className={`px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                platform === 'lichess' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              Lichess
            </button>
            <button
              type="button"
              onClick={() => setPlatform('chess.com')}
              className={`px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                platform === 'chess.com' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              Chess.com
            </button>
          </div>
        </div>

        <div className="flex-1 w-full relative">
          <input
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="Halka açık platform kullanıcı adınızı girin..."
            className="w-full bg-slate-900 border border-slate-700/50 rounded-lg pl-8 pr-3 py-2 text-xs text-white focus:outline-hidden focus:ring-1 focus:ring-indigo-500"
          />
          <Search size={14} className="text-slate-500 absolute left-2.5 top-3.5" />
        </div>

        <button
          type="submit"
          disabled={isLoading || !username.trim()}
          className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 text-xs font-bold rounded-lg flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer shadow-md shadow-indigo-500/10"
        >
          {isLoading ? (
            <>
              <RotateCw size={14} className="animate-spin" />
              <span>Oyunlar Aranıyor...</span>
            </>
          ) : (
            <>
              <Globe size={14} />
              <span>Maçlarımı Çek</span>
            </>
          )}
        </button>

      </form>

      {/* Error displays */}
      {errorMsg && (
        <div className="bg-rose-500/10 border border-rose-500/35 p-3 rounded-xl text-xs text-rose-450 flex items-center gap-2">
          <AlertCircle size={14} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Active Stage: Split view if a game is loaded, else list retrieved games */}
      {activeGame ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Board Area */}
          <div className="lg:col-span-5 flex flex-col items-center gap-4">
            <div className="w-full h-auto">
              <Chessboard
                fen={boardFen}
                playable={false}
                theme={boardTheme}
                highlightedSquares={[]}
                lastMove={null}
              />
            </div>

            {/* Replay controller */}
            <div className="flex justify-between items-center bg-slate-900 p-2.5 rounded-xl border border-slate-700/50 w-full text-xs font-mono shadow-sm">
              <div className="flex gap-2">
                <button
                  onClick={handleStepBackward}
                  disabled={currentMoveIdx <= 0}
                  className="bg-slate-800 border border-slate-705 p-1 px-3 text-slate-300 hover:text-white rounded disabled:opacity-30 cursor-pointer"
                >
                  ◀ Geri
                </button>
                <button
                  onClick={handleStepForward}
                  disabled={currentMoveIdx >= activeGameMoves.length}
                  className="bg-slate-800 border border-slate-705 p-1 px-3 text-slate-300 hover:text-white rounded disabled:opacity-30 cursor-pointer"
                >
                  İleri ▶
                </button>
              </div>

              <span className="text-slate-500 text-[10px]">
                Hamle Adımı: {currentMoveIdx} / {activeGameMoves.length}
              </span>
            </div>

            <button
              onClick={() => setActiveGame(null)}
              className="text-xs text-slate-400 hover:text-slate-200 underline cursor-pointer"
            >
              ← Diğer Son Maçlar Listesine Dön
            </button>
          </div>

          {/* Right AI commentary report area */}
          <div className="lg:col-span-7 bg-[#1E293B] border border-slate-700/50 rounded-2xl p-6 space-y-4 shadow-md">
            
            <div className="flex justify-between items-start border-b border-slate-700/50 pb-3">
              <div>
                <span className="text-[10px] bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 px-2 py-0.5 rounded font-mono uppercase font-bold">
                  {activeGame.platform} İthalat Raporu
                </span>
                <h4 className="text-sm font-bold text-white mt-1.5">
                  White: {activeGame.white} vs Black: {activeGame.black}
                </h4>
              </div>
              <span className="text-xs font-bold font-mono text-emerald-400 text-right">{activeGame.result}</span>
            </div>

            {/* AI Report Card */}
            <div>
              <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest block mb-2 flex items-center gap-1 font-mono">
                <Award size={12} fill="rgba(129,140,248,0.15)" />
                Gerçek Maç AI Analiz Özeti:
              </span>

              {aiLoading ? (
                <div className="flex flex-col items-center justify-center p-12 space-y-2">
                  <div className="w-6 h-6 border-t-2 border-indigo-500 rounded-full animate-spin" />
                  <span className="text-[11px] text-slate-405 font-mono">Maçınızdaki açılış varyantları ve hata şemaları çözümleniyor...</span>
                </div>
              ) : (
                <div className="text-xs text-slate-300 leading-relaxed font-sans whitespace-pre-line bg-slate-900 p-4 rounded-xl border border-slate-700/50 max-h-80 overflow-y-auto">
                  {aiReport}
                </div>
              )}
            </div>

            <div className="bg-indigo-950/20 p-3 rounded-lg border border-indigo-500/10 text-[10px] text-slate-400 flex items-center gap-1.5">
              <HelpCircle size={12} className="shrink-0 text-indigo-400" />
              <span>Seçtiğiniz maçı adım adım ilerletip taşların hareket koordinasyonunu tahtadan canlı olarak izleyebilirsiniz!</span>
            </div>

          </div>

        </div>
      ) : (
        // List of last fetched games
        games.length > 0 && (
          <div className="space-y-3">
            <span className="text-xs font-bold text-slate-400 block mb-1">
              {username} Kullanıcısının Son 5 Kamusal Karşılaşması:
            </span>

            <div className="space-y-2">
              {games.map(g => (
                <div key={g.id} className="bg-[#1E293B] border border-slate-700/50 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] bg-slate-900 border border-slate-700 font-bold px-1.5 py-0.5 rounded uppercase text-slate-400">
                        {g.platform}
                      </span>
                      <span className="text-xs text-slate-450">{g.date}</span>
                    </div>

                    <h4 className="text-sm font-bold text-white mt-1.5">
                      White: <span className="text-indigo-305 font-semibold">{g.white}</span> vs Black: <span className="text-indigo-400 font-semibold">{g.black}</span>
                    </h4>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-mono font-bold text-slate-400 mr-2">{g.result}</span>
                    <button
                      onClick={() => handleLoadGameToAnalyze(g)}
                      className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 text-xs font-bold rounded-lg flex items-center gap-1 cursor-pointer shadow-sm"
                    >
                      <Play size={10} />
                      Yükle & AI Analizi Yap
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      )}

    </div>
  );
}
