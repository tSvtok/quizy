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
