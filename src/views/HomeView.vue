<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useQuizStore } from '@/stores/quizStore';
import { useQuiz } from '@/composables/useQuiz';
import { useSound } from '@/composables/useSound';

const router = useRouter();
const store = useQuizStore();
const { fetchAllQuestions, loading, error } = useQuiz();
const { playTick, setEnabled, soundEnabled } = useSound();

const isStarting = ref(false);

const rules = [
  { icon: '📚', text: '3 levels with 5 questions each' },
  { icon: '⏱️', text: '5-minute global countdown timer' },
  { icon: '🎯', text: '20 points per correct answer' },
  { icon: '🏆', text: 'Pass thresholds: L1 (40), L2 (60), L3 (80)' }
];

async function startQuiz(): Promise<void> {
  if (isStarting.value) return;
  
  isStarting.value = true;
  playTick();
  
  try {
    const questions = await fetchAllQuestions();
    store.setQuestions(questions);
    store.startGame();
    
    await new Promise(resolve => setTimeout(resolve, 300));
    router.push('/quiz');
  } catch {
    console.error('Failed to start quiz');
  } finally {
    isStarting.value = false;
  }
}

function toggleSound(): void {
  setEnabled(!soundEnabled.value);
}
</script>

<template>
  <div class="home-view">
    <div class="container">
      <header class="header">
        <div class="logo-container">
          <span class="logo-icon">🧠</span>
          <h1 class="logo-text">Vue Quiz</h1>
        </div>
        <p class="tagline">Test your Vue.js knowledge!</p>
      </header>

      <div class="card rules-card">
        <h2 class="section-title">How to Play</h2>
        <ul class="rules-list">
          <li 
            v-for="(rule, index) in rules" 
            :key="index"
            class="rule-item"
            :style="{ animationDelay: `${index * 100}ms` }"
          >
            <span class="rule-icon">{{ rule.icon }}</span>
            <span class="rule-text">{{ rule.text }}</span>
          </li>
        </ul>
      </div>

      <div v-if="error" class="error-message">
        {{ error }}
      </div>

      <div class="actions">
        <button
          type="button"
          class="start-button"
          :disabled="loading || isStarting"
          @click="startQuiz"
        >
          <span v-if="loading || isStarting" class="loading-spinner" />
          <span v-else class="button-content">
            <span class="button-icon">🚀</span>
            Start Quiz
          </span>
        </button>

        <button
          type="button"
          class="sound-toggle"
          :aria-label="soundEnabled ? 'Disable sound' : 'Enable sound'"
          @click="toggleSound"
        >
          {{ soundEnabled ? '🔊' : '🔇' }}
        </button>
      </div>

      <div v-if="store.getStoredScores().length > 0" class="history-section">
        <h3 class="history-title">Recent Scores</h3>
        <ul class="history-list">
          <li 
            v-for="(entry, index) in store.getStoredScores().slice(-3).reverse()" 
            :key="index"
            class="history-item"
          >
            <span class="history-date">{{ new Date(entry.date).toLocaleDateString() }}</span>
            <span class="history-score">{{ entry.total }} pts</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-view {
  @apply min-h-screen flex items-center justify-center p-4;
  @apply bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50;
  @apply dark:from-gray-900 dark:via-purple-900/20 dark:to-gray-900;
}

.container {
  @apply w-full max-w-md space-y-8;
}

.header {
  @apply text-center space-y-4;
  animation: fadeInDown 0.6s ease-out;
}

.logo-container {
  @apply flex items-center justify-center gap-3;
}

.logo-icon {
  @apply text-5xl sm:text-6xl;
  animation: float 3s ease-in-out infinite;
}

@keyframes float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-10px);
  }
}

.logo-text {
  @apply text-4xl sm:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600;
  @apply bg-clip-text text-transparent;
}

.tagline {
  @apply text-lg text-gray-600 dark:text-gray-400;
}

.card {
  @apply bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl p-6;
  @apply border border-gray-200 dark:border-gray-700;
  @apply shadow-xl;
  animation: fadeInUp 0.6s ease-out 0.2s both;
}

.section-title {
  @apply text-xl font-bold text-gray-800 dark:text-white mb-4 text-center;
}

.rules-list {
  @apply space-y-3;
}

.rule-item {
  @apply flex items-center gap-3 p-3 rounded-xl;
  @apply bg-gray-50 dark:bg-gray-700/50;
  animation: fadeInLeft 0.5s ease-out both;
}

.rule-icon {
  @apply text-2xl;
}

.rule-text {
  @apply text-gray-700 dark:text-gray-300;
}

.error-message {
  @apply text-center text-red-500 p-4 rounded-xl bg-red-50 dark:bg-red-900/30;
  animation: shake 0.5s ease-in-out;
}

.actions {
  @apply flex items-center justify-center gap-4;
  animation: fadeInUp 0.6s ease-out 0.4s both;
}

.start-button {
  @apply relative px-8 py-4 rounded-xl font-bold text-lg;
  @apply bg-gradient-to-r from-blue-500 to-purple-600 text-white;
  @apply shadow-lg shadow-blue-500/30;
  @apply hover:shadow-xl hover:shadow-blue-500/40;
  @apply hover:scale-105 active:scale-95;
  @apply disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100;
  @apply transition-all duration-200;
  @apply focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2;
}

.button-content {
  @apply flex items-center gap-2;
}

.button-icon {
  @apply text-xl;
}

.loading-spinner {
  @apply w-6 h-6 border-2 border-white border-t-transparent rounded-full;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.sound-toggle {
  @apply w-12 h-12 rounded-full text-2xl;
  @apply bg-white dark:bg-gray-800;
  @apply border border-gray-200 dark:border-gray-700;
  @apply hover:scale-110 active:scale-95;
  @apply transition-transform duration-200;
  @apply focus:outline-none focus:ring-2 focus:ring-blue-500;
}

.history-section {
  @apply text-center;
  animation: fadeInUp 0.6s ease-out 0.6s both;
}

.history-title {
  @apply text-sm font-medium text-gray-500 dark:text-gray-400 mb-2 uppercase tracking-wider;
}

.history-list {
  @apply flex flex-wrap justify-center gap-2;
}

.history-item {
  @apply flex items-center gap-2 px-3 py-1 rounded-full;
  @apply bg-white/60 dark:bg-gray-800/60 text-sm;
}

.history-date {
  @apply text-gray-500 dark:text-gray-400;
}

.history-score {
  @apply font-bold text-blue-600 dark:text-blue-400;
}

@keyframes fadeInDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes fadeInLeft {
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

@keyframes shake {
  0%, 100% {
    transform: translateX(0);
  }
  10%, 30%, 50%, 70%, 90% {
    transform: translateX(-4px);
  }
  20%, 40%, 60%, 80% {
    transform: translateX(4px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .logo-icon,
  .rule-item,
  .loading-spinner {
    animation: none;
  }
  
  .start-button,
  .sound-toggle {
    transition: none;
  }
}
</style>
