<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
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

// Keys 1-4 or A-D answer, Enter moves on
function handleKey(e: KeyboardEvent): void {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
  if (e.key === 'Enter' && showNextButton.value) {
    e.preventDefault();
    handleNextQuestion();
    return;
  }
  const i = '1234'.indexOf(e.key) >= 0 ? '1234'.indexOf(e.key) : ['a', 'b', 'c', 'd'].indexOf(e.key.toLowerCase());
  const choice = currentQuestion.value?.choices[i];
  if (choice && !store.answerSubmitted && !store.hidden.includes(choice)) handleAnswerSelect(choice);
}

onMounted(() => window.addEventListener('keydown', handleKey));
onUnmounted(() => window.removeEventListener('keydown', handleKey));

function handleNextQuestion(): void {
  if (isTransitioning.value) return;
  if (store.isLastQuestion) {
    isTransitioning.value = true;
    store.stopTimer(); // clock can't run out mid-finish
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

      <div class="power-row">
        <span class="combo" :class="{ hot: store.streak > 1 }">Combo x{{ store.streak }} (+{{ store.bonus }} bonus)</span>
        <button type="button" :disabled="store.fiftyUsed || store.answerSubmitted" @click="store.useFifty()">50:50</button>
        <button type="button" :disabled="store.timeUsed || store.answerSubmitted" @click="store.addTime()">+30 sec</button>
      </div>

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

          </button>
        </Transition>
      </main>
    </div>
  </div>
</template>
