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

// Letter rank, like an arcade result screen
const rank = computed(() => {
  if (!hasPassed.value) return 'F';
  if (percentage.value === 100) return 'S';
  if (percentage.value >= 80) return 'A';
  return percentage.value >= 60 ? 'B' : 'C';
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
  store.saveScoreToStorage();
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
            <span class="status-icon">{{ rank }}</span>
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
              </button>
            </template>
            
            <template v-else-if="!hasPassed">
              <button
                type="button"
                class="action-button retry"
                @click="handleRetry"
              >
                Retry Level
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
                View results
              </button>
            </template>
          </div>
        </div>
      </Transition>
    </div>
  </div>
</template>
