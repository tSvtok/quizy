import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { Question, Score, GameStatus } from '@/types/quiz.types';
import { 
  LEVEL_THRESHOLDS, 
  POINTS_PER_CORRECT, 
  MAX_TIME_SECONDS,
  QUESTIONS_PER_LEVEL 
} from '@/types/quiz.types';

const STORAGE_KEY = 'quiz_score_history';

export const useQuizStore = defineStore('quiz', () => {
  const currentLevel = ref<1 | 2 | 3>(1);
  const currentQuestionIndex = ref<number>(0);
  const score = ref<Score>({ level1: 0, level2: 0, level3: 0 });
  const timeRemaining = ref<number>(MAX_TIME_SECONDS);
  const timerActive = ref<boolean>(false);
  const questions = ref<Question[]>([]);
  const gameStatus = ref<GameStatus>('idle');
  const selectedAnswer = ref<string | null>(null);
  const answerSubmitted = ref<boolean>(false);

  // Combo and lifeline state for one run
  const bonus = ref(0);
  const levelStartBonus = ref(0);
  const streak = ref(0);
  const bestStreak = ref(0);
  const hidden = ref<string[]>([]);
  const fiftyUsed = ref(false);
  const timeUsed = ref(false);

  const currentQuestion = computed<Question | null>(() => {
    const levelQuestions = getLevelQuestions.value;
    if (levelQuestions.length === 0) return null;
    return levelQuestions[currentQuestionIndex.value] || null;
  });

  const getLevelQuestions = computed<Question[]>(() => {
    return questions.value.filter(q => q.level === currentLevel.value);
  });

  const isLastQuestion = computed<boolean>(() => {
    return currentQuestionIndex.value >= getLevelQuestions.value.length - 1;
  });

  const levelScore = computed<number>(() => {
    switch (currentLevel.value) {
      case 1: return score.value.level1;
      case 2: return score.value.level2;
      case 3: return score.value.level3;
      default: return 0;
    }
  });

  const totalScore = computed<number>(() => {
    return score.value.level1 + score.value.level2 + score.value.level3 + bonus.value;
  });

  const hasPassed = computed<boolean>(() => {
    const threshold = LEVEL_THRESHOLDS.find(t => t.level === currentLevel.value)?.threshold || 0;
    return levelScore.value >= threshold;
  });

  const timerProgress = computed<number>(() => {
    return (timeRemaining.value / MAX_TIME_SECONDS) * 100;
  });

  const timerColor = computed<'green' | 'yellow' | 'red'>(() => {
    if (timeRemaining.value > 60) return 'green';
    if (timeRemaining.value > 30) return 'yellow';
    return 'red';
  });

  function setQuestions(fetchedQuestions: Question[]): void {
    // Shuffle answers so players can't memorise positions
    questions.value = fetchedQuestions.map(q => {
      const c = [...q.choices];
      for (let i = c.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [c[i], c[j]] = [c[j], c[i]];
      }
      return { ...q, choices: c as Question['choices'] };
    });
  }

  function startGame(): void {
    currentLevel.value = 1;
    currentQuestionIndex.value = 0;
    score.value = { level1: 0, level2: 0, level3: 0 };
    timeRemaining.value = MAX_TIME_SECONDS;
    gameStatus.value = 'playing';
    bonus.value = levelStartBonus.value = streak.value = bestStreak.value = 0;
    hidden.value = [];
    fiftyUsed.value = timeUsed.value = false;
    selectedAnswer.value = null;
    answerSubmitted.value = false;
    timerActive.value = true;
  }

  function submitAnswer(choice: string): boolean {
    if (answerSubmitted.value || !currentQuestion.value) return false;

    selectedAnswer.value = choice;
    answerSubmitted.value = true;

    const isCorrect = choice === currentQuestion.value.correct_answer;
    if (isCorrect) {
      const currentKey = `level${currentLevel.value}` as keyof Score;
      score.value[currentKey] += POINTS_PER_CORRECT;
      // Each extra hit in a row is worth +5, up to +20
      bonus.value += Math.min(streak.value, 4) * 5;
      streak.value++;
      bestStreak.value = Math.max(bestStreak.value, streak.value);
    } else {
      streak.value = 0;
    }

    return isCorrect;
  }

  function nextQuestion(): void {
    if (isLastQuestion.value) {
      completeLevel();
    } else {
      currentQuestionIndex.value++;
      hidden.value = [];
      selectedAnswer.value = null;
      answerSubmitted.value = false;
    }
  }

  function completeLevel(): void {
    timerActive.value = false;
    gameStatus.value = 'level_complete';
    hidden.value = [];
  }

  function nextLevel(): void {
    if (currentLevel.value === 3) {
      if (hasPassed.value) {
        gameStatus.value = 'win';
        saveScoreToStorage();
      }
      return;
    }

    currentLevel.value = (currentLevel.value + 1) as 1 | 2 | 3;
    currentQuestionIndex.value = 0;
    levelStartBonus.value = bonus.value;
    selectedAnswer.value = null;
    answerSubmitted.value = false;
    timerActive.value = true;
    gameStatus.value = 'playing';
  }

  function retryLevel(): void {
    const levelKey = `level${currentLevel.value}` as keyof Score;
    score.value[levelKey] = 0;
    // Drop combo points earned in the failed attempt
    bonus.value = levelStartBonus.value;
    streak.value = 0;
    currentQuestionIndex.value = 0;
    hidden.value = [];
    selectedAnswer.value = null;
    answerSubmitted.value = false;
    timerActive.value = true;
    gameStatus.value = 'playing';
  }

  function gameOver(): void {
    timerActive.value = false;
    gameStatus.value = 'game_over';
    saveScoreToStorage();
  }

  function resetGame(): void {
    currentLevel.value = 1;
    currentQuestionIndex.value = 0;
    score.value = { level1: 0, level2: 0, level3: 0 };
    timeRemaining.value = MAX_TIME_SECONDS;
    timerActive.value = false;
    gameStatus.value = 'idle';
    selectedAnswer.value = null;
    answerSubmitted.value = false;
    questions.value = [];
    bonus.value = 0;
    levelStartBonus.value = 0;
    streak.value = 0;
    bestStreak.value = 0;
    hidden.value = [];
    fiftyUsed.value = false;
    timeUsed.value = false;
  }

  function useFifty(): void {
    const q = currentQuestion.value;
    if (!q || fiftyUsed.value || answerSubmitted.value) return;
    fiftyUsed.value = true;
    hidden.value = q.choices.filter(c => c !== q.correct_answer).sort(() => Math.random() - 0.5).slice(0, 2);
  }

  function addTime(): void {
    if (timeUsed.value || answerSubmitted.value) return;
    timeUsed.value = true;
    timeRemaining.value = Math.min(timeRemaining.value + 30, MAX_TIME_SECONDS);
  }

  function startTimer(): void {
    timerActive.value = true;
  }

  function stopTimer(): void {
    timerActive.value = false;
  }

  function decrementTime(): void {
    if (timeRemaining.value > 0) {
      timeRemaining.value--;
    }
    if (timeRemaining.value === 0) {
      gameOver();
    }
  }

  function saveScoreToStorage(): void {
    try {
      const history = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      history.push({
        date: new Date().toISOString(),
        score: score.value,
        total: totalScore.value,
        levelsCompleted: currentLevel.value
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(-10)));
    } catch {
      console.warn('Failed to save score to localStorage');
    }
  }

  function getStoredScores(): Array<{ date: string; score: Score; total: number }> {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }

  return {
    currentLevel,
    currentQuestionIndex,
    score,
    timeRemaining,
    timerActive,
    questions,
    gameStatus,
    selectedAnswer,
    answerSubmitted,
    currentQuestion,
    getLevelQuestions,
    isLastQuestion,
    levelScore,
    totalScore,
    hasPassed,
    timerProgress,
    timerColor,
    POINTS_PER_CORRECT,
    QUESTIONS_PER_LEVEL,
    setQuestions,
    startGame,
    submitAnswer,
    nextQuestion,
    completeLevel,
    nextLevel,
    retryLevel,
    gameOver,
    resetGame,
    startTimer,
    stopTimer,
    decrementTime,
    getStoredScores,
    saveScoreToStorage,
    bonus,
    streak,
    bestStreak,
    hidden,
    fiftyUsed,
    timeUsed,
    useFifty,
    addTime
  };
});
