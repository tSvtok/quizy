<script setup lang="ts">
import { computed } from 'vue';
import { useQuizStore } from '@/stores/quizStore';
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
        :class="{ eliminated: useQuizStore().hidden.includes(choice) }"
        v-for="(choice, index) in question.choices"
        :key="choice"
        :choice="choice"
        :index="index"
        :is-selected="selectedAnswer === choice"
        :is-correct="choice === question.correct_answer"
        :is-submitted="answerSubmitted"
        :disabled="answerSubmitted || useQuizStore().hidden.includes(choice)"
        :stagger-delay="staggerDelay + (index * 50)"
        @select="handleSelectAnswer"
      />
    </TransitionGroup>
  </div>
</template>
