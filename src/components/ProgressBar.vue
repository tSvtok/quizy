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
