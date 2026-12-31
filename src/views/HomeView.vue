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
  '3 levels of 5 questions, 5 minutes on the clock',
  '20 points per hit, plus a combo bonus for streaks',
  'Pass marks: 40, 60, then 80 points',
  'One 50:50 and one +30 seconds per run',
  'Keys: 1-4 or A-D to answer, Enter to continue'
];

const best = Math.max(0, ...store.getStoredScores().map(e => e.total));

async function startQuiz(): Promise<void> {
  if (isStarting.value) return;
  
  isStarting.value = true;
  playTick();
  
  try {
    const questions = await fetchAllQuestions();
    const hasCompleteQuestionSet =
      questions.length === 15 &&
      ([1, 2, 3] as const).every(level =>
        questions.filter(question => question.level === level).length === 5
      );

    if (!hasCompleteQuestionSet) {
      store.resetGame();
      return;
    }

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
          <h1 class="logo-text">Vue Arena</h1>
        </div>
        <p class="tagline">Beat the clock. Prove you know Vue.</p>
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
            <span class="rule-text">{{ rule }}</span>
          </li>
        </ul>
      </div>

      <p v-if="best" class="best">Best score: {{ best }}</p>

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
            Start game
          </span>
        </button>

        <button
          type="button"
          class="sound-toggle"
          :aria-label="soundEnabled ? 'Disable sound' : 'Enable sound'"
          @click="toggleSound"
        >
          {{ soundEnabled ? 'Sound on' : 'Sound off' }}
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
