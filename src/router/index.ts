import { createRouter, createWebHistory } from '@ionic/vue-router';
import type { RouteRecordRaw } from 'vue-router';
import TabsPage from '@/views/TabsPage.vue';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: '/home',
  },
  {
    path: '/',
    component: TabsPage,
    children: [
      {
        path: 'home',
        name: 'Home',
        component: () => import('@/views/WelcomeScreen.vue'),
      },
      {
        path: 'poses',
        name: 'Poses',
        component: () => import('@/views/PosesScreen.vue'),
      },
      {
        path: 'poses/:id',
        name: 'PoseDetail',
        component: () => import('@/views/PoseDetailScreen.vue'),
      },
      {
        path: 'poses/:id/practice',
        name: 'PosePractice',
        component: () => import('@/views/NarratorScreen.vue'),
      },
      {
        path: 'practice',
        name: 'Practice',
        component: () => import('@/views/PracticeScreen.vue'),
      },
      {
        path: 'sequences/:id',
        name: 'SequencePreview',
        component: () => import('@/views/SequencePreviewScreen.vue'),
      },
      {
        path: 'sequences/:id/play',
        name: 'SequencePlayer',
        component: () => import('@/views/SequencePlayerScreen.vue'),
      },
      {
        path: 'progress',
        name: 'Progress',
        component: () => import('@/views/ProgressScreen.vue'),
      },
      {
        path: 'study',
        name: 'Study',
        component: () => import('@/views/StudyScreen.vue'),
      },
      {
        path: 'score',
        name: 'Score',
        component: () => import('@/views/ScoreScreen.vue'),
      },
    ],
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

export default router;
