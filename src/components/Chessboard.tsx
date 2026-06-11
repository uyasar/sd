import React, { useState, useEffect } from 'react';
import { Chess, Square } from 'chess.js';
import { BoardTheme } from '../types';

interface ChessboardProps {
  fen: string;
  onMove?: (from: string, to: string) => void;
  playable?: boolean;
  theme?: BoardTheme;
  highlightedSquares?: string[];
  lastMove?: { from: string; to: string } | null;
}

// Inline SVGs for chess pieces to guarantee perfect vector look on all devices and themes
const PIECE_SVGS: Record<string, Record<string, React.ReactNode>> = {
  w: {
    p: (
      <svg className="w-full h-full drop-shadow-md" viewBox="0 0 45 45">
        <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-.83.62-1.41 1.61-1.41 2.72v3h11v-3c0-1.11-.58-2.1-1.41-2.72 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#fff" stroke="#000" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    ),
    r: (
      <svg className="w-full h-full drop-shadow-md" viewBox="0 0 45 45">
        <path d="M9 39h27v-3H9v3zm3-13v7h21v-7H12zm2.5-4l1.5-4h18l1.5 4H14.5zM12 12v4h21v-4H12zm-3-3v3h27V9H9zm3-3v3h5V6h3v3h5V6h3v3h5V6h3v3h5V6h-27z" fill="#fff" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    n: (
      <svg className="w-full h-full drop-shadow-md" viewBox="0 0 45 45">
        <path d="M 22,10 C 22,10 19,11 16,15 C 13,19 13,23 13,23 C 13,23 14,20 18,20 C 18,20 17,21 15,24 C 13,27 13,31 13,31 C 13,31 15,30 22,30 C 29,30 31,31 31,31 C 31,31 31,27 30,24 C 29,21 28,20 28,20 C 32,20 33,23 33,23 C 33,23 33,19 30,15 C 27,11 24,10 24,10 y" fill="#fff" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 9,39 L 36,39 L 36,36 L 9,36 L 9,39 z" fill="#fff" stroke="#000" strokeWidth="1.5" />
        <path d="M 11,32 L 34,32 L 31,35 L 14,35 L 11,32 z" fill="#fff" stroke="#000" strokeWidth="1.5" />
      </svg>
    ),
    b: (
      <svg className="w-full h-full drop-shadow-md" viewBox="0 0 45 45">
        <path d="M9 36h27v-3H9v3zm3-4h21v-2H12v2zm10.5-25c-2.4 0-4.5 1.5-4.5 4 0 .9.3 1.7.9 2.4.6.6.9 1.5.9 2.5v1.2c0 .8-.5 1.5-1.2 1.7-.8.3-1.6.8-2 1.5-.5.8-.6 1.7-.3 2.5.3.8 1 1.4 1.8 1.6.8.2 1.7 0 2.3-.5.4-.3.9-.5 1.4-.5h1.4c.5 0 1 .2 1.4.5.6.5 1.5.7 2.3.5.8-.2 1.5-.8 1.8-1.6.3-.8.2-1.7-.3-2.5-.4-.7-1.2-1.2-2-1.5-.7-.2-1.2-.9-1.2-1.7V15c0-1 .3-1.9.9-2.5.6-.7.9-1.5.9-2.4 0-2.5-2.1-4-4.5-4z" fill="#fff" stroke="#000" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="22.5" cy="5" r="2" fill="#fff" stroke="#000" />
      </svg>
    ),
    q: (
      <svg className="w-full h-full drop-shadow-md" viewBox="0 0 45 45">
        <path d="M8 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm10-5a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm10 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm10 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM9 37h27v-3H9v3zm3-19l3 13h18l3-13H12zm-3-3l1.5 5h22.5L36 15H9z" fill="#fff" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="22.5" cy="11" r="2" fill="#fff" stroke="#000" />
      </svg>
    ),
    k: (
      <svg className="w-full h-full drop-shadow-md" viewBox="0 0 45 45">
        <path d="M12 36h21v-3H12v3zm6-12h9v-3h-9v3zm1.5-12h6v-3h-6v3zM9 39h27v-3H9v3zm13.5-31V5h-3v3H15v3h4.5v4.5h3V11H27V8h-4.5z" fill="#fff" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M11.5 30C15 32 30 32 33.5 30 37 24 37 15 33.5 13 30 11 15 11 11.5 13 8 15 8 24 11.5 30z" fill="#fff" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  },
  b: {
    p: (
      <svg className="w-full h-full drop-shadow-md" viewBox="0 0 45 45">
        <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-.83.62-1.41 1.61-1.41 2.72v3h11v-3c0-1.11-.58-2.1-1.41-2.72 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="#2d3748" stroke="#1a202c" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    ),
    r: (
      <svg className="w-full h-full drop-shadow-md" viewBox="0 0 45 45">
        <path d="M9 39h27v-3H9v3zm3-13v7h21v-7H12zm2.5-4l1.5-4h18l1.5 4H14.5zM12 12v4h21v-4H12zm-3-3v3h27V9H9zm3-3v3h5V6h3v3h5V6h3v3h5V6h3v3h5V6h-27z" fill="#2d3748" stroke="#1a202c" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    ),
    n: (
      <svg className="w-full h-full drop-shadow-md" viewBox="0 0 45 45">
        <path d="M 22,10 C 22,10 19,11 16,15 C 13,19 13,23 13,23 C 13,23 14,20 18,20 C 18,20 17,21 15,24 C 13,27 13,31 13,31 C 13,31 15,30 22,30 C 29,30 31,31 31,31 C 31,31 31,27 30,24 C 29,21 28,20 28,20 C 32,20 33,23 33,23 C 33,23 33,19 30,15 C 27,11 24,10 24,10 y" fill="#2d3748" stroke="#1a202c" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M 9,39 L 36,39 L 36,36 L 9,36 L 9,39 z" fill="#2d3748" stroke="#1a202c" strokeWidth="1.5" />
        <path d="M 11,32 L 34,32 L 31,35 L 14,35 L 11,32 z" fill="#2d3748" stroke="#1a202c" strokeWidth="1.5" />
      </svg>
    ),
    b: (
      <svg className="w-full h-full drop-shadow-md" viewBox="0 0 45 45">
        <path d="M9 36h27v-3H9v3zm3-4h21v-2H12v2zm10.5-25c-2.4 0-4.5 1.5-4.5 4 0 .9.3 1.7.9 2.4.6.6.9 1.5.9 2.5v1.2c0 .8-.5 1.5-1.2 1.7-.8.3-1.6.8-2 1.5-.5.8-.6 1.7-.3 2.5.3.8 1 1.4 1.8 1.6.8.2 1.7 0 2.3-.5.4-.3.9-.5 1.4-.5h1.4c.5 0 1 .2 1.4.5.6.5 1.5.7 2.3.5.8-.2 1.5-.8 1.8-1.6.3-.8.2-1.7-.3-2.5-.4-.7-1.2-1.2-2-1.5-.7-.2-1.2-.9-1.2-1.7V15c0-1 .3-1.9.9-2.5.6-.7.9-1.5.9-2.4 0-2.5-2.1-4-4.5-4z" fill="#2d3748" stroke="#1a202c" strokeWidth="1.5" strokeLinecap="round" />
        <circle cx="22.5" cy="5" r="2" fill="#2d3748" stroke="#1a202c" />
      </svg>
    ),
    q: (
      <svg className="w-full h-full drop-shadow-md" viewBox="0 0 45 45">
        <path d="M8 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm10-5a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm10 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0zm10 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM9 37h27v-3H9v3zm3-19l3 13h18l3-13H12zm-3-3l1.5 5h22.5L36 15H9z" fill="#2d3748" stroke="#1a202c" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="22.5" cy="11" r="2" fill="#2d3748" stroke="#1a202c" />
      </svg>
    ),
    k: (
      <svg className="w-full h-full drop-shadow-md" viewBox="0 0 45 45">
        <path d="M12 36h21v-3H12v3zm6-12h9v-3h-9v3zm1.5-12h6v-3h-6v3zM9 39h27v-3H9v3zm13.5-31V5h-3v3H15v3h4.5v4.5h3V11H27V8h-4.5z" fill="#2d3748" stroke="#1a202c" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M11.5 30C15 32 30 32 33.5 30 37 24 37 15 33.5 13 30 11 15 11 11.5 13 8 15 8 24 11.5 30z" fill="#2d3748" stroke="#1a202c" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    )
  }
};

const BOARD_THEME_CLASSES: Record<BoardTheme, { light: string; dark: string; border: string; highlight: string; lastMoveHighlight: string }> = {
  classic: {
    light: 'bg-slate-200 text-slate-800',
    dark: 'bg-slate-700 text-slate-100',
    border: 'border-slate-800',
    highlight: 'bg-emerald-500/50 hover:bg-emerald-500/75',
    lastMoveHighlight: 'bg-amber-400/30'
  },
  wood: {
    light: 'bg-[#f2d8b3] text-[#5c4033]',
    dark: 'bg-[#b88b4a] text-amber-50',
    border: 'border-[#5c4033]',
    highlight: 'bg-lime-500/50 hover:bg-lime-500/75',
    lastMoveHighlight: 'bg-yellow-600/30'
  },
  cyber: {
    light: 'bg-slate-800 text-cyan-400 border border-cyan-500/10',
    dark: 'bg-slate-950 text-indigo-400 border border-cyan-500/10',
    border: 'border-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.15)]',
    highlight: 'bg-pink-500/50 hover:bg-pink-500/70 shadow-[inset_0_0_8px_rgba(236,72,153,0.6)]',
    lastMoveHighlight: 'bg-cyan-500/25 border border-cyan-400'
  },
  glass: {
    light: 'bg-teal-500/20 text-teal-800 backdrop-blur-xs',
    dark: 'bg-teal-950/85 text-teal-100 backdrop-blur-xs',
    border: 'border-teal-900',
    highlight: 'bg-sky-400/50 hover:bg-sky-400/75',
    lastMoveHighlight: 'bg-teal-400/30'
  },
  children: {
    light: 'bg-yellow-50 text-sky-800',
    dark: 'bg-sky-400 text-yellow-50',
    border: 'border-amber-400 rounded-xl overflow-hidden shadow-lg',
    highlight: 'bg-rose-400/60 hover:bg-rose-400/80',
    lastMoveHighlight: 'bg-orange-300/40'
  }
};

export default function Chessboard({
  fen,
  onMove,
  playable = true,
  theme = 'classic',
  highlightedSquares = [],
  lastMove = null
}: ChessboardProps) {
  const [selectedSquare, setSelectedSquare] = useState<string | null>(null);
  const [validPlayerMoves, setValidPlayerMoves] = useState<string[]>([]);
  const [chessEngine, setChessEngine] = useState<Chess>(new Chess());

  // Synchronize board whenever FEN changes
  useEffect(() => {
    try {
      const engine = new Chess(fen);
      setChessEngine(engine);
    } catch (e) {
      console.error("Invalid FEN provided, starting fresh Chess board.", e);
      setChessEngine(new Chess());
    }
    setSelectedSquare(null);
    setValidPlayerMoves([]);
  }, [fen]);

  const activeTheme = BOARD_THEME_CLASSES[theme];

  const ranks = [8, 7, 6, 5, 4, 3, 2, 1];
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  const getSquareName = (fileIndex: number, rank: number): string => {
    return `${files[fileIndex]}${rank}`;
  };

  const handleSquareClick = (squareName: string) => {
    if (!playable) return;

    // Check if clicking a destination square (for valid move)
    if (selectedSquare && validPlayerMoves.includes(squareName)) {
      if (onMove) {
        onMove(selectedSquare, squareName);
      }
      setSelectedSquare(null);
      setValidPlayerMoves([]);
      return;
    }

    // Try selecting a piece on the clicked square
    const piece = chessEngine.get(squareName as Square);
    if (piece) {
      setSelectedSquare(squareName);
      // Fetch legal moves from this square for display
      const moves = chessEngine.moves({ square: squareName as Square, verbose: true });
      setValidPlayerMoves(moves.map(m => m.to));
    } else {
      setSelectedSquare(null);
      setValidPlayerMoves([]);
    }
  };

  return (
    <div className={`w-full max-w-lg aspect-square p-2 border-4 ${activeTheme.border} bg-neutral-900 rounded-lg select-none flex flex-col justify-between`}>
      <div className="grid grid-cols-8 grid-rows-8 h-full w-full relative">
        {ranks.map((rank, rankIndex) => {
          return files.map((file, fileIndex) => {
            const squareName = getSquareName(fileIndex, rank);
            const isDark = (rankIndex + fileIndex) % 2 === 1;
            const piece = chessEngine.get(squareName as Square);
            const isSelected = selectedSquare === squareName;
            const isValidDestination = validPlayerMoves.includes(squareName);
            const isCustomHighlighted = highlightedSquares.includes(squareName);
            const isPartOfLastMove = lastMove && (lastMove.from === squareName || lastMove.to === squareName);

            let squareBgClass = isDark ? activeTheme.dark : activeTheme.light;
            if (isValidDestination) {
              squareBgClass = activeTheme.highlight;
            } else if (isCustomHighlighted) {
              squareBgClass = 'bg-orange-500/50';
            } else if (isSelected) {
              squareBgClass = 'bg-indigo-500/40 ring-4 ring-indigo-500/50 z-10';
            } else if (isPartOfLastMove) {
              squareBgClass = activeTheme.lastMoveHighlight;
            }

            return (
              <div
                key={squareName}
                id={`square-${squareName}`}
                onClick={() => handleSquareClick(squareName)}
                className={`relative flex items-center justify-center transition-all duration-150 cursor-pointer ${squareBgClass}`}
              >
                {/* Visual Label for Files (Only on bottom row) */}
                {rankIndex === 7 && (
                  <span className="absolute bottom-0.5 right-1 text-[10px] sm:text-xs font-bold font-mono opacity-50 z-0">
                    {file}
                  </span>
                )}
                
                {/* Visual Label for Ranks (Only on left column) */}
                {fileIndex === 0 && (
                  <span className="absolute top-0.5 left-1 text-[10px] sm:text-xs font-bold font-mono opacity-50 z-0">
                    {rank}
                  </span>
                )}

                {/* Render Chess Piece */}
                {piece && (
                  <div className={`w-[84%] h-[84%] flex items-center justify-center z-10 hover:scale-105 active:scale-95 transition-transform duration-100`}>
                    {PIECE_SVGS[piece.color]?.[piece.type] || piece.type.toUpperCase()}
                  </div>
                )}

                {/* Valid Move Dot (when no piece is on cell) */}
                {isValidDestination && !piece && (
                  <div className="w-5 h-5 rounded-full bg-black/25 absolute z-20 pointer-events-none" />
                )}
              </div>
            );
          });
        })}
      </div>
    </div>
  );
}
