<script setup lang="ts">
import { ref, watch, computed } from 'vue';

interface Props {
  choice: string;
  index: number;
  isSelected: boolean;
  isCorrect: boolean;
  isSubmitted: boolean;
  disabled: boolean;
  staggerDelay: number;
}

const props = defineProps<Props>();

const emit = defineEmits<{
  select: [choice: string];
}>();

const isAnimating = ref<boolean>(false);
const showResult = ref<boolean>(false);

const buttonClasses = computed(() => {
  const classes = ['choice-button'];
  
  if (props.isSelected && props.isSubmitted) {
    if (props.isCorrect) {
      classes.push('correct');
    } else {
      classes.push('wrong');
    }
  } else if (props.isSubmitted && props.isCorrect) {
    classes.push('reveal-correct');
  }
  
  return classes.join(' ');
});

const choiceLabel = computed(() => {
  const labels = ['A', 'B', 'C', 'D'];
  return labels[props.index] || '';
});

watch(() => props.isSubmitted, (submitted) => {
  if (submitted && (props.isSelected || props.isCorrect)) {
    showResult.value = true;
    
    if (props.isSelected && props.isCorrect) {
      isAnimating.value = true;
      setTimeout(() => {
        isAnimating.value = false;
      }, 400);
    }
  }
});

function handleClick(): void {
  if (!props.disabled) {
    emit('select', props.choice);
  }
}
</script>

<template>
  <button
    type="button"
    :class="buttonClasses"
    :disabled="disabled"
    :style="{ animationDelay: `${staggerDelay}ms` }"
    :aria-label="`Choice ${choiceLabel}: ${choice}`"
    :aria-pressed="isSelected"
    @click="handleClick"
  >
    <span class="choice-label">{{ choiceLabel }}</span>
    <span class="choice-text">{{ choice }}</span>
  </button>
</template>

<style scoped>
.choice-button {
  @apply relative flex items-center gap-3 p-4 sm:p-5 rounded-xl font-medium text-left;
  @apply bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700;
  @apply transition-all duration-200 ease-out;
  @apply hover:border-blue-400 dark:hover:border-blue-500;
  @apply hover:shadow-lg hover:scale-[1.02];
  @apply focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2;
  animation: buttonFadeIn 0.4s ease-out both;
}

.choice-button:disabled {
  @apply cursor-not-allowed;
  @apply hover:scale-100 hover:shadow-none;
}

.choice-label {
  @apply flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center;
  @apply bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300;
  @apply font-bold text-sm sm:text-base;
  @apply transition-colors duration-200;
}

.choice-text {
  @apply flex-1 text-base sm:text-lg text-gray-800 dark:text-white;
}

@keyframes buttonFadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.choice-button.correct {
  @apply bg-green-50 dark:bg-green-900/30 border-green-500;
}

.choice-button.correct .choice-label {
  @apply bg-green-500 text-white;
}

.choice-button.correct .choice-text {
  @apply text-green-800 dark:text-green-200;
}

.choice-button.correct {
  animation: correctPulse 0.4s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes correctPulse {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.08);
  }
  100% {
    transform: scale(1);
  }
}

.choice-button.wrong {
  @apply bg-red-50 dark:bg-red-900/30 border-red-500;
  animation: shake 0.5s ease-in-out;
}

.choice-button.wrong .choice-label {
  @apply bg-red-500 text-white;
}

.choice-button.wrong .choice-text {
  @apply text-red-800 dark:text-red-200;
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

.choice-button.reveal-correct {
  @apply bg-green-50 dark:bg-green-900/30 border-green-500;
}

.choice-button.reveal-correct .choice-label {
  @apply bg-green-500 text-white;
}

.choice-button.reveal-correct .choice-text {
  @apply text-green-800 dark:text-green-200;
}

@media (prefers-reduced-motion: reduce) {
  .choice-button,
  .choice-button.correct,
  .choice-button.wrong {
    animation: none;
  }
  
  .choice-button {
    transition: none;
  }
}
</style>
