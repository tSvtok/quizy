<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { useQuizStore } from '@/stores/quizStore';
import { useTimer } from '@/composables/useTimer';
import { useSound } from '@/composables/useSound';
import QuestionCard from '@/components/QuestionCard.vue';
import TimerBar from '@/components/TimerBar.vue';
import ScoreDisplay from '@/components/ScoreDisplay.vue';
import ProgressBar from '@/components/ProgressBar.vue';

const router = useRouter();
const store = useQuizStore();
const { formattedTime, progress, color } = useTimer();
const { playCorrect, playWrong } = useSound();

const questionAnimationKey = ref(0);
const isTransitioning = ref(false);

const currentQuestion = computed(() => store.currentQuestion);
const questionsCount = computed(() => store.getLevelQuestions.length);
const showNextButton = ref(false);

watch(() => store.gameStatus, (status) => {
  if (status === 'level_complete') {
    router.push('/level-result');
  } else if (status === 'game_over') {
    router.push('/game-over');
  }
});

watch(() => store.currentQuestionIndex, () => {
  showNextButton.value = false;
  questionAnimationKey.value++;
});

function handleAnswerSelect(choice: string): void {
  const isCorrect = store.submitAnswer(choice);
  
  if (isCorrect) {
    playCorrect();
  } else {
    playWrong();
  }
  
  showNextButton.value = true;
}

function handleNextQuestion(): void {
  if (store.isLastQuestion) {
    isTransitioning.value = true;
    setTimeout(() => {
      store.completeLevel();
    }, 300);
  } else {
    store.nextQuestion();
  }
}

onMounted(() => {
  if (!store.currentQuestion) {
    router.push('/');
  }
});
</script>

<template>
  <div class="quiz-view">
    <div class="quiz-container">
      <header class="quiz-header">
        <TimerBar 
          :progress="progress" 
          :color="color"
          :formatted-time="formattedTime"
        />
        
        <div class="header-row">
          <ProgressBar 
            :current="store.currentQuestionIndex"
            :total="questionsCount"
            :level="store.currentLevel"
          />
          
          <ScoreDisplay 
            :score="store.levelScore"
            :label="`Level ${store.currentLevel}`"
          />
        </div>
      </header>

      <main class="quiz-main">
        <Transition 
          mode="out-in"
          @before-leave="isTransitioning = true"
          @after-enter="isTransitioning = false"
        >
          <div :key="questionAnimationKey" class="question-wrapper">
            <QuestionCard
              v-if="currentQuestion"
              :question="currentQuestion"
              :selected-answer="store.selectedAnswer"
              :answer-submitted="store.answerSubmitted"
              :animation-delay="100"
              @select-answer="handleAnswerSelect"
            />
          </div>
        </Transition>

        <Transition name="fade">
          <button
            v-if="showNextButton && !isTransitioning"
            type="button"
            class="next-button"
            @click="handleNextQuestion"
          >
            {{ store.isLastQuestion ? 'Finish Level' : 'Next Question' }}
            <span class="button-arrow">→</span>
          </button>
        </Transition>
      </main>
    </div>
  </div>
</template>

<style scoped>
.quiz-view {
  @apply min-h-screen py-4 sm:py-8 px-4;
  @apply bg-gradient-to-b from-gray-50 to-gray-100;
  @apply dark:from-gray-900 dark:to-gray-800;
}

.quiz-container {
  @apply w-full max-w-3xl mx-auto space-y-6;
}

.quiz-header {
  @apply space-y-4;
}

.header-row {
  @apply flex flex-col sm:flex-row items-stretch sm:items-center gap-4;
}

.quiz-main {
  @apply flex flex-col items-center;
}

.question-wrapper {
  @apply w-full;
}

.next-button {
  @apply mt-8 px-8 py-4 rounded-xl font-bold text-lg;
  @apply bg-gradient-to-r from-green-500 to-emerald-600 text-white;
  @apply shadow-lg shadow-green-500/30;
  @apply hover:shadow-xl hover:shadow-green-500/40 hover:scale-105;
  @apply active:scale-95;
  @apply transition-all duration-200;
  @apply focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2;
}

.button-arrow {
  @apply ml-2;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease, transform 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

@media (prefers-reduced-motion: reduce) {
  .next-button {
    transition: none;
  }
  
  .fade-enter-active,
  .fade-leave-active {
    transition: none;
  }
}
</style>
