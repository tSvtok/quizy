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
