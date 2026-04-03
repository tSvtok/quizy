<script setup lang="ts">
import { ref, watch } from 'vue';

interface Props {
  score: number;
  label?: string;
  animated?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  label: 'Score',
  animated: true
});

const displayScore = ref(props.score);
const isAnimating = ref(false);

watch(() => props.score, (newScore, oldScore) => {
  if (!props.animated) {
    displayScore.value = newScore;
    return;
  }
  
  if (newScore > oldScore) {
    isAnimating.value = true;
    animateScore(oldScore, newScore);
  } else {
    displayScore.value = newScore;
  }
});

function animateScore(from: number, to: number): void {
  const duration = 500;
  const steps = 10;
  const increment = (to - from) / steps;
  const stepDuration = duration / steps;
  
  let current = from;
  let step = 0;
  
  const interval = setInterval(() => {
    step++;
    current += increment;
    displayScore.value = Math.round(current);
    
    if (step >= steps) {
      clearInterval(interval);
      displayScore.value = to;
      setTimeout(() => {
        isAnimating.value = false;
      }, 100);
    }
  }, stepDuration);
}
</script>

<template>
  <div 
    class="score-display"
    :class="{ 'is-animating': isAnimating }"
    role="status"
    :aria-label="`${label}: ${displayScore} points`"
  >
    <span class="score-label">{{ label }}</span>
    <span class="score-value" :class="{ bounce: isAnimating }">
      {{ displayScore }}
    </span>
    <span class="score-suffix">pts</span>
  </div>
</template>

<style scoped>
.score-display {
  @apply flex items-baseline gap-1 px-4 py-2 rounded-xl;
  @apply bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm;
  @apply border border-gray-200 dark:border-gray-700;
}

.score-label {
  @apply text-sm font-medium text-gray-500 dark:text-gray-400;
}

.score-value {
  @apply text-2xl font-bold text-gray-900 dark:text-white tabular-nums;
}

.score-suffix {
  @apply text-sm text-gray-400 dark:text-gray-500;
}

.score-display.is-animating {
  @apply bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800;
}

.score-display.is-animating .score-value {
  @apply text-blue-600 dark:text-blue-400;
}

.score-value.bounce {
  animation: scoreBounce 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes scoreBounce {
  0% {
    transform: scale(1);
  }
  30% {
    transform: scale(1.3);
  }
  60% {
    transform: scale(0.95);
  }
  100% {
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .score-value.bounce {
    animation: none;
  }
}
</style>
