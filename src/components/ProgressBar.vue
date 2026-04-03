<script setup lang="ts">
import { computed } from 'vue';

interface Props {
  current: number;
  total: number;
  level: number;
}

const props = defineProps<Props>();

const progress = computed(() => {
  return ((props.current + 1) / props.total) * 100;
});

const levelLabel = computed(() => {
  const levelNames: Record<number, string> = {
    1: 'Beginner',
    2: 'Intermediate',
    3: 'Advanced'
  };
  return levelNames[props.level] || `Level ${props.level}`;
});
</script>

<template>
  <div class="progress-container">
    <div class="progress-header">
      <span class="level-badge">
        Level {{ level }}
      </span>
      <span class="level-name">{{ levelLabel }}</span>
      <span class="question-count">
        {{ current + 1 }} / {{ total }}
      </span>
    </div>
    <div 
      class="progress-bar-track"
      role="progressbar"
      :aria-valuenow="current + 1"
      :aria-valuemin="1"
      :aria-valuemax="total"
      :aria-label="`Question ${current + 1} of ${total}`"
    >
      <div 
        class="progress-bar-fill"
        :style="{ width: `${progress}%` }"
      />
      <div class="progress-dots">
        <span 
          v-for="i in total" 
          :key="i"
          class="progress-dot"
          :class="{ 
            'active': i <= current + 1,
            'current': i === current + 1
          }"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.progress-container {
  @apply w-full space-y-3;
}

.progress-header {
  @apply flex items-center justify-between text-sm;
}

.level-badge {
  @apply px-3 py-1 rounded-full font-semibold text-xs uppercase tracking-wider;
  @apply bg-gradient-to-r from-blue-500 to-purple-600 text-white;
}

.level-name {
  @apply font-medium text-gray-600 dark:text-gray-400;
}

.question-count {
  @apply font-mono text-gray-500 dark:text-gray-400;
}

.progress-bar-track {
  @apply relative h-2 rounded-full overflow-hidden;
  @apply bg-gray-200 dark:bg-gray-700;
}

.progress-bar-fill {
  @apply absolute inset-y-0 left-0 rounded-full;
  @apply bg-gradient-to-r from-blue-500 to-purple-600;
  transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
}

.progress-dots {
  @apply absolute inset-0 flex items-center justify-between px-1;
}

.progress-dot {
  @apply w-2 h-2 rounded-full;
  @apply bg-white/50 dark:bg-gray-600/50;
  transition: all 0.3s ease;
}

.progress-dot.active {
  @apply bg-white dark:bg-gray-300;
}

.progress-dot.current {
  @apply w-3 h-3;
  animation: dotPulse 1.5s ease-in-out infinite;
}

@keyframes dotPulse {
  0%, 100% {
    box-shadow: 0 0 0 0 rgba(255, 255, 255, 0.4);
  }
  50% {
    box-shadow: 0 0 0 6px rgba(255, 255, 255, 0);
  }
}

@media (prefers-reduced-motion: reduce) {
  .progress-bar-fill {
    transition: none;
  }
  
  .progress-dot {
    transition: none;
  }
  
  .progress-dot.current {
    animation: none;
  }
}
</style>
