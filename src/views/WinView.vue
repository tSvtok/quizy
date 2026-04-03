<script setup lang="ts">
import { ref, onMounted, computed, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { useQuizStore } from '@/stores/quizStore';
import { useSound } from '@/composables/useSound';

const router = useRouter();
const store = useQuizStore();
const { playLevelComplete } = useSound();

const canvasRef = ref<HTMLCanvasElement | null>(null);
const isVisible = ref(false);

const totalScore = computed(() => store.totalScore);
const maxPossibleScore = computed(() => store.QUESTIONS_PER_LEVEL * 3 * store.POINTS_PER_CORRECT);
const percentage = computed(() => Math.round((totalScore.value / maxPossibleScore.value) * 100));

const levelScores = computed(() => ({
  level1: store.score.level1,
  level2: store.score.level2,
  level3: store.score.level3
}));

onMounted(async () => {
  await nextTick();
  
  setTimeout(() => {
    isVisible.value = true;
    playLevelComplete();
    launchConfetti();
  }, 200);
});

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  rotation: number;
  rotationSpeed: number;
  gravity: number;
  opacity: number;
}

function launchConfetti(): void {
  const canvas = canvasRef.value;
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = width;
  canvas.height = height;

  const particles: Particle[] = [];
  const colors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
  
  for (let i = 0; i < 150; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height - height,
      vx: (Math.random() - 0.5) * 4,
      vy: Math.random() * 3 + 2,
      color: colors[Math.floor(Math.random() * colors.length)],
      size: Math.random() * 10 + 5,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.2,
      gravity: 0.05,
      opacity: 1
    });
  }

  let animationId: number;

  function animate(): void {
    if (!ctx || !canvas) return;
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.rotation += p.rotationSpeed;
      p.opacity -= 0.003;

      if (p.opacity <= 0 || p.y > canvas.height) {
        particles.splice(i, 1);
        continue;
      }

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.globalAlpha = p.opacity;
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    }

    if (particles.length > 0) {
      animationId = requestAnimationFrame(animate);
    }
  }

  animate();

  setTimeout(() => {
    cancelAnimationFrame(animationId);
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, 5000);
}

function handleRestart(): void {
  store.resetGame();
  router.push('/');
}
</script>

<template>
  <div class="win-view">
    <canvas ref="canvasRef" class="confetti-canvas" />
    
    <div class="container">
      <Transition name="scale">
        <div v-if="isVisible" class="win-card">
          <div class="trophy-section">
            <span class="trophy">🏆</span>
            <div class="sparkles">
              <span class="sparkle" style="--delay: 0s">✨</span>
              <span class="sparkle" style="--delay: 0.2s">⭐</span>
              <span class="sparkle" style="--delay: 0.4s">✨</span>
            </div>
          </div>

          <h1 class="title">Congratulations!</h1>
          <p class="subtitle">You've mastered all levels!</p>

          <div class="final-score">
            <div class="score-circle">
              <span class="score-value">{{ totalScore }}</span>
              <span class="score-label">Total Points</span>
            </div>
          </div>

          <div class="percentage-display">
            <span class="percentage-value">{{ percentage }}%</span>
            <span class="percentage-label">Final Score</span>
          </div>

          <div class="stats-grid">
            <div class="stat-card">
              <span class="stat-icon">📚</span>
              <span class="stat-value">3</span>
              <span class="stat-label">Levels</span>
            </div>
            <div class="stat-card">
              <span class="stat-icon">❓</span>
              <span class="stat-value">15</span>
              <span class="stat-label">Questions</span>
            </div>
            <div class="stat-card">
              <span class="stat-icon">🎯</span>
              <span class="stat-value">{{ maxPossibleScore }}</span>
              <span class="stat-label">Max Score</span>
            </div>
          </div>

          <div class="score-breakdown">
            <div class="breakdown-title">Your Journey</div>
            <div class="breakdown-list">
              <div 
                v-for="level in [1, 2, 3]" 
                :key="level"
                class="breakdown-item"
              >
                <span class="level-badge">L{{ level }}</span>
                <div class="level-bar">
                  <div 
                    class="level-fill"
                    :class="{ perfect: levelScores[`level${level}` as keyof typeof levelScores] === 100 }"
                    :style="{ width: `${levelScores[`level${level}` as keyof typeof levelScores] as number}%` }"
                  />
                </div>
                <span class="level-score">{{ levelScores[`level${level}` as keyof typeof levelScores] }}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            class="restart-button"
            @click="handleRestart"
          >
            <span class="button-icon">🎮</span>
            Play Again
          </button>
        </div>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.win-view {
  @apply min-h-screen flex items-center justify-center p-4;
  @apply bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50;
  @apply dark:from-gray-900 dark:via-yellow-900/20 dark:to-gray-900;
  @apply relative overflow-hidden;
}

.confetti-canvas {
  @apply fixed inset-0 w-full h-full pointer-events-none z-50;
}

.container {
  @apply w-full max-w-lg relative z-10;
}

.win-card {
  @apply bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-3xl p-8;
  @apply border border-amber-200 dark:border-amber-700;
  @apply shadow-2xl;
}

.trophy-section {
  @apply text-center mb-6 relative;
}

.trophy {
  @apply text-8xl;
  animation: trophyBounce 1s ease-in-out infinite;
}

@keyframes trophyBounce {
  0%, 100% {
    transform: translateY(0) rotate(0);
  }
  25% {
    transform: translateY(-15px) rotate(-5deg);
  }
  75% {
    transform: translateY(-15px) rotate(5deg);
  }
}

.sparkles {
  @apply absolute inset-0 flex items-center justify-center pointer-events-none;
}

.sparkle {
  @apply absolute text-2xl;
  top: 0;
  left: 50%;
  animation: sparkleFloat 2s ease-in-out infinite;
  animation-delay: var(--delay);
}

@keyframes sparkleFloat {
  0%, 100% {
    opacity: 0;
    transform: translateY(0) scale(0.5);
  }
  50% {
    opacity: 1;
    transform: translateY(-30px) scale(1);
  }
}

.title {
  @apply text-4xl font-bold text-center mb-2;
  @apply bg-gradient-to-r from-amber-500 to-orange-600 bg-clip-text text-transparent;
}

.subtitle {
  @apply text-center text-gray-600 dark:text-gray-400 mb-8;
}

.final-score {
  @apply flex justify-center mb-4;
}

.score-circle {
  @apply w-40 h-40 rounded-full flex flex-col items-center justify-center;
  @apply bg-gradient-to-br from-amber-100 to-orange-100;
  @apply dark:from-amber-900/50 dark:to-orange-900/50;
  @apply border-4 border-amber-400;
}

.score-value {
  @apply text-5xl font-bold text-amber-600 dark:text-amber-400;
}

.score-label {
  @apply text-sm text-amber-600 dark:text-amber-400;
}

.percentage-display {
  @apply text-center mb-8;
}

.percentage-value {
  @apply block text-6xl font-bold bg-gradient-to-r from-green-500 to-emerald-600 bg-clip-text text-transparent;
}

.percentage-label {
  @apply text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wider;
}

.stats-grid {
  @apply grid grid-cols-3 gap-3 mb-8;
}

.stat-card {
  @apply flex flex-col items-center p-4 rounded-xl;
  @apply bg-gray-50 dark:bg-gray-700/50;
}

.stat-icon {
  @apply text-2xl mb-1;
}

.stat-value {
  @apply text-xl font-bold text-gray-800 dark:text-white;
}

.stat-label {
  @apply text-xs text-gray-500 dark:text-gray-400;
}

.score-breakdown {
  @apply bg-gray-50 dark:bg-gray-700/50 rounded-2xl p-4 mb-8;
}

.breakdown-title {
  @apply text-sm font-medium text-gray-500 dark:text-gray-400 mb-3 uppercase tracking-wider text-center;
}

.breakdown-list {
  @apply space-y-3;
}

.breakdown-item {
  @apply flex items-center gap-3;
}

.level-badge {
  @apply w-10 h-10 rounded-lg flex items-center justify-center;
  @apply bg-gradient-to-br from-blue-500 to-purple-600 text-white text-sm font-bold;
}

.level-bar {
  @apply flex-1 h-3 rounded-full bg-gray-200 dark:bg-gray-600 overflow-hidden;
}

.level-fill {
  @apply h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-600;
  transition: width 1s ease-out;
}

.level-fill.perfect {
  @apply bg-gradient-to-r from-yellow-400 to-amber-500;
}

.level-score {
  @apply w-10 text-sm font-bold text-gray-600 dark:text-gray-300 text-right;
}

.restart-button {
  @apply w-full py-4 px-6 rounded-xl font-bold text-lg;
  @apply bg-gradient-to-r from-green-500 to-emerald-600 text-white;
  @apply shadow-lg shadow-green-500/30;
  @apply flex items-center justify-center gap-2;
  @apply hover:scale-[1.02] active:scale-[0.98];
  @apply transition-all duration-200;
  @apply focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2;
}

.button-icon {
  @apply text-xl;
}

.scale-enter-active {
  animation: scaleIn 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes scaleIn {
  from {
    opacity: 0;
    transform: scale(0.8);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .trophy,
  .sparkle {
    animation: none;
  }
  
  .level-fill,
  .restart-button {
    transition: none;
  }
  
  .scale-enter-active {
    animation: fadeIn 0.3s ease-out;
  }
  
  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }
}
</style>
