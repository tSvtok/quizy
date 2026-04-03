<script setup lang="ts">
import { computed } from 'vue';
import type { TimerColor } from '@/types/quiz.types';

interface Props {
  progress: number;
  color: TimerColor;
  formattedTime: string;
}

const props = defineProps<Props>();

const barClasses = computed(() => {
  const base = 'timer-bar-fill';
  switch (props.color) {
    case 'green':
      return `${base} bg-green-500`;
    case 'yellow':
      return `${base} bg-yellow-500`;
    case 'red':
      return `${base} bg-red-500`;
    default:
      return `${base} bg-green-500`;
  }
});

const pulseClass = computed(() => {
  return props.color === 'red' ? 'pulse' : '';
});
</script>

<template>
  <div 
    class="timer-container"
    role="timer"
    :aria-label="`Time remaining: ${formattedTime}`"
    :aria-valuenow="progress"
    aria-valuemin="0"
    aria-valuemax="100"
  >
    <div class="timer-info">
      <span class="timer-icon">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="w-5 h-5">
          <path fill-rule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 6a.75.75 0 00-1.5 0v6c0 .414.336.75.75.75h4.5a.75.75 0 000-1.5h-3.75V6z" clip-rule="evenodd" />
        </svg>
      </span>
      <span class="timer-text" :class="color">{{ formattedTime }}</span>
    </div>
    <div class="timer-bar-track">
      <div 
        :class="[barClasses, pulseClass]"
        :style="{ width: `${progress}%` }"
      />
    </div>
  </div>
</template>

<style scoped>
.timer-container {
  @apply w-full space-y-2;
}

.timer-info {
  @apply flex items-center justify-center gap-2;
}

.timer-icon {
  @apply text-gray-600 dark:text-gray-400;
}

.timer-text {
  @apply font-mono font-bold text-lg;
  transition: color 0.3s ease;
}

.timer-text.green {
  @apply text-green-600 dark:text-green-400;
}

.timer-text.yellow {
  @apply text-yellow-600 dark:text-yellow-400;
}

.timer-text.red {
  @apply text-red-600 dark:text-red-400;
}

.timer-bar-track {
  @apply w-full h-3 rounded-full overflow-hidden;
  @apply bg-gray-200 dark:bg-gray-700;
}

.timer-bar-fill {
  @apply h-full rounded-full;
  transition: width 0.3s linear, background-color 0.5s ease;
}

.pulse {
  animation: timerPulse 1s ease-in-out infinite;
}

@keyframes timerPulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.7;
  }
}

@media (prefers-reduced-motion: reduce) {
  .timer-bar-fill,
  .timer-text {
    transition: none;
  }
  
  .pulse {
    animation: none;
  }
}
</style>
