export interface User {
  id: string;
  name: string;
  role: 'student' | 'admin';
  ageGroup: 'child' | 'adult';
  completedLessons: string[]; // lessonIds
  completedPuzzles: string[]; // lessonIds or puzzleIds
  points: number;
  streak: number;
  createdAt: string;
}

export interface ExampleGame {
  title: string;
  white: string;
  black: string;
  result: string;
  pgn: string;
  moves: string[]; // Array of standard moves (e.g. ['e4', 'e5', 'Nf3', 'Nc6'])
  description?: string;
}

export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description: string;
  duration: string;
  textExplanation: string;
  videoUrl: string; // e.g. YouTube embed or mock-video
  videoTitle: string;
  exampleGames: ExampleGame[];
  puzzleFen: string; // Initial Board State
  puzzleSolution: string[]; // Array of moves like ['e4f5', 'g8h6'] or standard algebraic notation
  puzzleTitle: string;
  puzzleHint: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  category: 'child' | 'adult';
  difficulty: 'Başlangıç' | 'Orta Seviye' | 'İleri Seviye';
  icon: string; // lucide icon name
  lessonsCount?: number;
}

export type BoardTheme = 'classic' | 'wood' | 'cyber' | 'glass' | 'children';
