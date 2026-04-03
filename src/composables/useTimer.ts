import { ref, watch, onUnmounted, computed } from 'vue';
import { useQuizStore } from '@/stores/quizStore';
import type { TimerColor } from '@/types/quiz.types';
import { MAX_TIME_SECONDS } from '@/types/quiz.types';

export function useTimer() {
  const store = useQuizStore();
  const intervalId = ref<number | null>(null);

  const timeRemaining = computed(() => store.timeRemaining);
  const isActive = computed(() => store.timerActive);
  const progress = computed(() => store.timerProgress);
  
  const color = computed<TimerColor>(() => {
    if (store.timeRemaining > 60) return 'green';
    if (store.timeRemaining > 30) return 'yellow';
    return 'red';
  });

  const formattedTime = computed<string>(() => {
    const minutes = Math.floor(store.timeRemaining / 60);
    const seconds = store.timeRemaining % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  });

  function start(): void {
    if (intervalId.value !== null) return;
    
    intervalId.value = window.setInterval(() => {
      if (store.timeRemaining > 0) {
        store.decrementTime();
      } else {
        stop();
      }
    }, 1000);
  }

  function stop(): void {
    if (intervalId.value !== null) {
      clearInterval(intervalId.value);
      intervalId.value = null;
    }
  }

  function reset(): void {
    stop();
    store.timeRemaining = MAX_TIME_SECONDS;
  }

  watch(() => store.timerActive, (active) => {
    if (active) {
      start();
    } else {
      stop();
    }
  }, { immediate: true });

  onUnmounted(() => {
    stop();
  });

  return {
    timeRemaining,
    isActive,
    progress,
    color,
    formattedTime,
    start,
    stop,
    reset
  };
}
