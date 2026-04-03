<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useQuizStore } from '@/stores/quizStore';
import { useSound } from '@/composables/useSound';
import ScoreDisplay from '@/components/ScoreDisplay.vue';

const router = useRouter();
const store = useQuizStore();
const { playGameOver } = useSound();

const isVisible = ref(false);
const showFlash = ref(true);

const totalScore = computed(() => store.totalScore);
const levelsCompleted = computed(() => store.currentLevel - 1);

onMounted(() => {
  playGameOver();
  
  setTimeout(() => {
    showFlash.value = false;
  }, 500);
  
  setTimeout(() => {
    isVisible.value = true;
  }, 600);
});

function handleRestart(): void {
  store.resetGame();
  router.push('/');
}
</script>

<template>
  <div class="game-over-view" :class="{ 'flash': showFlash }">
    <div class="container">
      <Transition name="fade">
        <div v-if="isVisible" class="game-over-card">
          <div class="icon-section">
            <span class="icon">⏰</span>
          </div>

          <h1 class="title">Time's Up!</h1>
          <p class="subtitle">Better luck next time!</p>

          <div class="score-section">
            <div class="score-display-wrapper">
              <ScoreDisplay 
                :score="totalScore"
                label="Total Score"
              />
            </div>
          </div>

          <div class="stats-row">
            <div class="stat">
              <span class="stat-value">{{ levelsCompleted }}</span>
              <span class="stat-label">Levels Passed</span>
            </div>
            <div class="stat">
              <span class="stat-value">3</span>
              <span class="stat-label">Levels Total</span>
            </div>
          </div>

          <div class="score-breakdown">
            <div class="breakdown-title">Score Breakdown</div>
            <div class="breakdown-list">
              <div class="breakdown-item">
                <span class="level-label">Level 1</span>
                <div class="level-bar">
                  <div 
                    class="level-fill"
                    :style="{ width: `${(store.score.level1 / 100) * 100}%` }"
                  />
                </div>
                <span class="level-score">{{ store.score.level1 }}</span>
              </div>
              <div class="breakdown-item">
                <span class="level-label">Level 2</span>
                <div class="level-bar">
                  <div 
                    class="level-fill"
                    :style="{ width: `${(store.score.level2 / 100) * 100}%` }"
                  />
                </div>
                <span class="level-score">{{ store.score.level2 }}</span>
              </div>
              <div class="breakdown-item">
                <span class="level-label">Level 3</span>
                <div class="level-bar">
                  <div 
                    class="level-fill"
                    :style="{ width: `${(store.score.level3 / 100) * 100}%` }"
                  />
                </div>
                <span class="level-score">{{ store.score.level3 }}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            class="restart-button"
            @click="handleRestart"
          >
            <span class="button-icon">↻</span>
            Try Again
          </button>
        </div>
      </Transition>

      <div class="overlay" />
    </div>
  </div>
</template>

<style scoped>
.game-over-view {
  @apply min-h-screen flex items-center justify-center p-4;
  @apply bg-gradient-to-br from-gray-900 via-red-900/30 to-gray-900;
  @apply relative overflow-hidden;
}

.game-over-view.flash {
  animation: redFlash 0.5s ease-out;
}

@keyframes redFlash {
  0%, 100% {
    background-color: rgb(15, 23, 42);
  }
  50% {
    background-color: rgb(127, 29, 29);
  }
}

.overlay {
  @apply absolute inset-0 bg-black/60;
  pointer-events: none;
}

.container {
  @apply w-full max-w-md relative z-10;
}

.game-over-card {
  @apply bg-gray-800/95 backdrop-blur-sm rounded-3xl p-8;
  @apply border border-gray-700;
  @apply shadow-2xl;
}

.icon-section {
  @apply text-center mb-6;
}

.icon {
  @apply text-7xl;
  animation: shake 0.5s ease-in-out;
}

@keyframes shake {
  0%, 100% {
    transform: rotate(0);
  }
  25% {
    transform: rotate(-10deg);
  }
  75% {
    transform: rotate(10deg);
  }
}

.title {
  @apply text-4xl font-bold text-center text-white mb-2;
}

.subtitle {
  @apply text-center text-gray-400 mb-8;
}

.score-section {
  @apply flex justify-center mb-6;
}

.score-display-wrapper {
  @apply scale-110;
}

.stats-row {
  @apply flex justify-center gap-8 mb-8;
}

.stat {
  @apply text-center;
}

.stat-value {
  @apply block text-3xl font-bold text-white;
}

.stat-label {
  @apply text-sm text-gray-400;
}

.score-breakdown {
  @apply bg-gray-900/50 rounded-2xl p-4 mb-8;
}

.breakdown-title {
  @apply text-sm font-medium text-gray-400 mb-3 uppercase tracking-wider;
}

.breakdown-list {
  @apply space-y-3;
}

.breakdown-item {
  @apply flex items-center gap-3;
}

.level-label {
  @apply w-16 text-sm text-gray-300;
}

.level-bar {
  @apply flex-1 h-2 rounded-full bg-gray-700 overflow-hidden;
}

.level-fill {
  @apply h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-600;
  @apply transition-all duration-500 ease-out;
}

.level-score {
  @apply w-8 text-sm font-bold text-gray-300 text-right;
}

.restart-button {
  @apply w-full py-4 px-6 rounded-xl font-bold text-lg;
  @apply bg-gradient-to-r from-blue-500 to-purple-600 text-white;
  @apply shadow-lg shadow-blue-500/30;
  @apply flex items-center justify-center gap-2;
  @apply hover:scale-[1.02] active:scale-[0.98];
  @apply transition-all duration-200;
  @apply focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2;
  @apply focus:ring-offset-gray-900;
}

.button-icon {
  @apply text-2xl;
}

.fade-enter-active {
  animation: fadeInUp 0.5s ease-out;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .icon,
  .game-over-view.flash {
    animation: none;
  }
  
  .level-fill,
  .restart-button {
    transition: none;
  }
  
  .fade-enter-active {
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
