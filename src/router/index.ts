import { createRouter, createWebHistory } from 'vue-router';
import { useQuizStore } from '@/stores/quizStore';
import HomeView from '@/views/HomeView.vue';

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
      meta: { transition: 'fade' }
    },
    {
      path: '/quiz',
      name: 'quiz',
      component: () => import('@/views/QuizView.vue'),
      meta: { transition: 'slide-left' }
    },
    {
      path: '/level-result',
      name: 'level-result',
      component: () => import('@/views/LevelResultView.vue'),
      meta: { transition: 'slide-up' }
    },
    {
      path: '/game-over',
      name: 'game-over',
      component: () => import('@/views/GameOverView.vue'),
      meta: { transition: 'fade' }
    },
    {
      path: '/win',
      name: 'win',
      component: () => import('@/views/WinView.vue'),
      meta: { transition: 'fade' }
    }
  ]
});

// No game running? Send the player home
router.beforeEach((to) => {
  if (to.name !== 'home' && useQuizStore().gameStatus === 'idle') return { name: 'home' };
});

export default router;
