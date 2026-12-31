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
            Try Again
          </button>
        </div>
      </Transition>

      <div class="overlay" />
    </div>
  </div>
</template>
