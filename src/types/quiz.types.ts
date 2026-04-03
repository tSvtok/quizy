export interface Question {
  id: number;
  question: string;
  choices: [string, string, string, string];
  correct_answer: string;
  level: 1 | 2 | 3;
}

export interface Score {
  level1: number;
  level2: number;
  level3: number;
}

export type GameStatus = 'idle' | 'playing' | 'level_complete' | 'game_over' | 'win';

export interface QuizState {
  currentLevel: 1 | 2 | 3;
  currentQuestionIndex: number;
  score: Score;
  timeRemaining: number;
  timerActive: boolean;
  questions: Question[];
  gameStatus: GameStatus;
  selectedAnswer: string | null;
  answerSubmitted: boolean;
}

export interface LevelThreshold {
  level: 1 | 2 | 3;
  threshold: number;
}

export const LEVEL_THRESHOLDS: LevelThreshold[] = [
  { level: 1, threshold: 40 },
  { level: 2, threshold: 60 },
  { level: 3, threshold: 80 },
];

export const POINTS_PER_CORRECT = 20;
export const QUESTIONS_PER_LEVEL = 5;
export const MAX_TIME_SECONDS = 300;

export interface TimerState {
  timeRemaining: number;
  isActive: boolean;
  totalTime: number;
}

export type TimerColor = 'green' | 'yellow' | 'red';

export interface AnswerFeedback {
  selectedAnswer: string | null;
  correctAnswer: string | null;
  isCorrect: boolean;
}
