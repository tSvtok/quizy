<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useQuizStore } from '@/stores/quizStore';
import { useSound } from '@/composables/useSound';
import { LEVEL_THRESHOLDS } from '@/types/quiz.types';

const router = useRouter();
const store = useQuizStore();
const { playLevelComplete, playWrong } = useSound();

const isVisible = ref(false);
const threshold = computed(() => {
  const t = LEVEL_THRESHOLDS.find(t => t.level === store.currentLevel);
  return t?.threshold || 0;
});

const hasPassed = computed(() => store.hasPassed);
const levelScore = computed(() => store.levelScore);
const maxScore = computed(() => store.QUESTIONS_PER_LEVEL * store.POINTS_PER_CORRECT);
const percentage = computed(() => Math.round((levelScore.value / maxScore.value) * 100));

const statusMessage = computed(() => {
  if (percentage.value === 100) return 'Perfect Score!';
  if (percentage.value >= 80) return 'Excellent!';
  if (percentage.value >= 60) return 'Good Job!';
  if (hasPassed.value) return 'Passed!';
  return 'Try Again!';
});

const statusIcon = computed(() => {
  if (percentage.value === 100) return '🏆';
  if (percentage.value >= 80) return '🌟';
  if (percentage.value >= 60) return '👏';
  if (hasPassed.value) return '✅';
  return '❌';
});

function handleNextLevel(): void {
  store.nextLevel();
  
  if (store.gameStatus === 'win') {
    router.push('/win');
  } else if (store.gameStatus === 'playing') {
    router.push('/quiz');
  }
}

function handleRetry(): void {
  store.retryLevel();
  router.push('/quiz');
}

function handleGoHome(): void {
  store.resetGame();
  router.push('/');
}

onMounted(() => {
  setTimeout(() => {
    isVisible.value = true;
    if (hasPassed.value) {
      playLevelComplete();
    } else {
      playWrong();
    }
  }, 100);
});
</script>

<template>
  <div class="level-result-view">
    <div class="container">
      <Transition name="bounce">
        <div v-if="isVisible" class="result-card">
          <div class="status-section">
            <span class="status-icon">{{ statusIcon }}</span>
            <h1 class="status-title">{{ statusMessage }}</h1>
          </div>

          <div class="score-section">
            <div class="score-circle" :class="{ passed: hasPassed }">
              <span class="score-percentage">{{ percentage }}%</span>
              <span class="score-label">Accuracy</span>
            </div>
          </div>

          <div class="stats-grid">
            <div class="stat-item">
              <span class="stat-value">{{ levelScore }}</span>
              <span class="stat-label">Points</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ threshold }}</span>
              <span class="stat-label">Required</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ maxScore }}</span>
              <span class="stat-label">Maximum</span>
            </div>
          </div>

          <div class="progress-info">
            <div class="progress-bar">
              <div 
                class="progress-fill"
                :class="{ passed: hasPassed }"
                :style="{ width: `${Math.min(percentage, 100)}%` }"
              />
              <div 
                class="threshold-marker"
                :style="{ left: `${(threshold / maxScore) * 100}%` }"
              />
            </div>
            <p class="progress-text">
              Level {{ store.currentLevel }} {{ hasPassed ? 'Completed!' : 'Not Passed' }}
            </p>
          </div>

          <div class="actions">
            <template v-if="hasPassed && store.currentLevel < 3">
              <button
                type="button"
                class="action-button primary"
                @click="handleNextLevel"
              >
                Next Level
                <span class="button-icon">→</span>
              </button>
            </template>
            
            <template v-else-if="!hasPassed">
              <button
                type="button"
                class="action-button retry"
                @click="handleRetry"
              >
                Retry Level
                <span class="button-icon">↻</span>
              </button>
              <button
                type="button"
                class="action-button secondary"
                @click="handleGoHome"
              >
                Home
              </button>
            </template>

            <template v-else-if="store.currentLevel === 3 && hasPassed">
              <button
                type="button"
                class="action-button win"
                @click="handleNextLevel"
              >
                🎉 View Results
              </button>
            </template>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.level-result-view {
  @apply min-h-screen flex items-center justify-center p-4;
  @apply bg-gradient-to-br from-gray-50 to-gray-100;
  @apply dark:from-gray-900 dark:to-gray-800;
}

.container {
  @apply w-full max-w-md;
}

.result-card {
  @apply bg-white dark:bg-gray-800 rounded-3xl p-8;
  @apply border border-gray-200 dark:border-gray-700;
  @apply shadow-2xl;
}

.status-section {
  @apply text-center mb-8;
}

.status-icon {
  @apply text-6xl block mb-4;
  animation: bounce 1s ease-in-out;
}

.status-title {
  @apply text-3xl font-bold text-gray-800 dark:text-white;
}

.score-section {
  @apply flex justify-center mb-8;
}

.score-circle {
  @apply w-36 h-36 rounded-full flex flex-col items-center justify-center;
  @apply bg-gray-100 dark:bg-gray-700;
  @apply border-4 border-gray-300 dark:border-gray-600;
  transition: all 0.5s ease;
}

.score-circle.passed {
  @apply bg-green-50 dark:bg-green-900/30;
  @apply border-green-500;
}

.score-percentage {
  @apply text-4xl font-bold text-gray-800 dark:text-white;
}

.score-circle.passed .score-percentage {
  @apply text-green-600 dark:text-green-400;
}

.score-label {
  @apply text-sm text-gray-500 dark:text-gray-400;
}

.stats-grid {
  @apply grid grid-cols-3 gap-4 mb-8;
}

.stat-item {
  @apply text-center p-4 rounded-xl bg-gray-50 dark:bg-gray-700/50;
}

.stat-value {
  @apply block text-2xl font-bold text-gray-800 dark:text-white;
}

.stat-label {
  @apply text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider;
}

.progress-info {
  @apply mb-8;
}

.progress-bar {
  @apply relative h-4 rounded-full bg-gray-200 dark:bg-gray-700 overflow-visible;
}

.progress-fill {
  @apply h-full rounded-full bg-gray-400;
  @apply transition-all duration-1000 ease-out;
}

.progress-fill.passed {
  @apply bg-gradient-to-r from-green-400 to-green-500;
}

.threshold-marker {
  @apply absolute top-0 bottom-0 w-1 bg-yellow-500;
  transform: translateX(-50%);
}

.progress-text {
  @apply text-center text-sm text-gray-600 dark:text-gray-400 mt-2;
}

.actions {
  @apply flex flex-col gap-3;
}

.action-button {
  @apply w-full py-4 px-6 rounded-xl font-bold text-lg;
  @apply flex items-center justify-center gap-2;
  @apply transition-all duration-200;
  @apply hover:scale-[1.02] active:scale-[0.98];
  @apply focus:outline-none focus:ring-2 focus:ring-offset-2;
}

.action-button.primary {
  @apply bg-gradient-to-r from-blue-500 to-purple-600 text-white;
  @apply shadow-lg shadow-blue-500/30;
  @apply focus:ring-blue-500;
}

.action-button.retry {
  @apply bg-gradient-to-r from-orange-500 to-red-500 text-white;
  @apply shadow-lg shadow-orange-500/30;
  @apply focus:ring-orange-500;
}

.action-button.secondary {
  @apply bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300;
  @apply focus:ring-gray-500;
}

.action-button.win {
  @apply bg-gradient-to-r from-yellow-500 to-orange-500 text-white;
  @apply shadow-lg shadow-yellow-500/30;
  @apply focus:ring-yellow-500;
  animation: pulse 2s ease-in-out infinite;
}

.button-icon {
  @apply text-xl;
}

@keyframes bounce {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-20px);
  }
}

@keyframes pulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(251, 146, 60, 0.4);
  }
  50% {
    box-shadow: 0 0 0 10px rgba(251, 146, 60, 0);
  }
}

.bounce-enter-active {
  animation: bounceIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes bounceIn {
  from {
    opacity: 0;
    transform: scale(0.5) translateY(50px);
  }
  to {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .status-icon,
  .action-button.win {
    animation: none;
  }
  
  .score-circle,
  .progress-fill,
  .action-button {
    transition: none;
  }
  
  .bounce-enter-active {
    animation: fadeIn 0.3s ease-out;
  }
  
  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
}
</style>
