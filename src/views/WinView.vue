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
const percentage = computed(() => Math.round(((totalScore.value - store.bonus) / maxPossibleScore.value) * 100));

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
            <span class="percentage-label">Accuracy</span>
          </div>

          <div class="stats-grid">
            <div class="stat-card">
              <span class="stat-value">3</span>
              <span class="stat-label">Levels</span>
            </div>
            <div class="stat-card">
              <span class="stat-value">15</span>
              <span class="stat-label">Questions</span>
            </div>
            <div class="stat-card">
              <span class="stat-value">{{ store.bestStreak }}</span>
              <span class="stat-label">Best combo</span>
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
            Play Again
          </button>
        </div>
      </Transition>
    </div>
  </div>
</template>
