<script setup lang="ts">
import { computed } from 'vue';
import ChoiceButton from './ChoiceButton.vue';
import type { Question } from '@/types/quiz.types';

interface Props {
  question: Question;
  selectedAnswer: string | null;
  answerSubmitted: boolean;
  animationDelay?: number;
}

const props = withDefaults(defineProps<Props>(), {
  animationDelay: 0
});

const emit = defineEmits<{
  selectAnswer: [choice: string];
}>();

const staggerDelay = computed(() => props.animationDelay);

function handleSelectAnswer(choice: string): void {
  if (!props.answerSubmitted) {
    emit('selectAnswer', choice);
  }
}
</script>

<template>
  <div class="question-card" role="group" :aria-label="`Question: ${question.question}`">
    <h2 
      class="question-text"
      :style="{ animationDelay: `${staggerDelay}ms` }"
    >
      {{ question.question }}
    </h2>
    
    <TransitionGroup 
      name="choice" 
      tag="div" 
      class="choices-grid"
      appear
    >
      <ChoiceButton
        v-for="(choice, index) in question.choices"
        :key="choice"
        :choice="choice"
        :index="index"
        :is-selected="selectedAnswer === choice"
        :is-correct="choice === question.correct_answer"
        :is-submitted="answerSubmitted"
        :disabled="answerSubmitted"
        :stagger-delay="staggerDelay + (index * 50)"
        @select="handleSelectAnswer"
      />
    </TransitionGroup>
  </div>
</template>

<style scoped>
.question-card {
  @apply w-full max-w-2xl mx-auto p-4 sm:p-6;
}

.question-text {
  @apply text-xl sm:text-2xl md:text-3xl font-bold text-center mb-8 text-gray-800 dark:text-white;
  animation: slideUp 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both;
}

.choices-grid {
  @apply grid grid-cols-1 gap-3 sm:gap-4;
}

@media (min-width: 640px) {
  .choices-grid {
    @apply grid-cols-2 gap-4;
  }
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.choice-enter-active {
  animation: choiceFadeIn 0.3s ease-out both;
}

@keyframes choiceFadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .question-text,
  .choice-enter-active {
    animation: none;
  }
}
</style>
