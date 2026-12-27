<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/practice" :text="t('common.back')" />
        </ion-buttons>
        <ion-title>{{ t('score.title') }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <div class="score-container">
        <div class="score-card">
          <div class="trophy-container">
            <ion-icon :icon="trophyOutline" class="trophy-icon"></ion-icon>
          </div>

          <h1 class="title">{{ t('score.title') }}</h1>
          <p class="subtitle">{{ t('score.subtitle') }}</p>

          <div class="score-circles">
            <div class="score-circle correct">
              <h2>{{ summary.correct }}</h2>
              <p>{{ t('score.correct') }}</p>
            </div>
            <div class="score-circle incorrect">
              <h2>{{ summary.incorrect }}</h2>
              <p>{{ t('score.incorrect') }}</p>
            </div>
          </div>

          <div class="accuracy-container">
            <div class="accuracy-bar">
              <div class="accuracy-fill" :style="{ width: `${summary.accuracy}%` }"></div>
            </div>
            <p class="accuracy-text">{{ t('score.accuracy', { percent: summary.accuracy }) }}</p>
          </div>

          <div class="missed-section">
            <h3>{{ t('score.missed') }}</h3>
            <p v-if="!missedPoses.length" class="subtitle">{{ t('score.noMissed') }}</p>
            <ion-button
              v-for="pose in missedPoses"
              :key="pose.id"
              expand="block"
              fill="outline"
              class="review-button"
              @click="reviewPose(pose.id)"
            >
              {{ t('score.review', { name: poseName(pose.id) }) }}
            </ion-button>
          </div>

          <div class="action-buttons">
            <ion-button expand="block" class="home-button" @click="goHome">
              <ion-icon :icon="homeOutline" slot="start"></ion-icon>
              {{ t('score.home') }}
            </ion-button>
            <ion-button expand="block" fill="outline" class="retry-button" @click="retrySession">
              <ion-icon :icon="refreshOutline" slot="start"></ion-icon>
              {{ t('score.retry') }}
            </ion-button>
          </div>
        </div>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonPage,
  IonContent,
  IonButton,
  IonIcon,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
} from '@ionic/vue';
import { trophyOutline, homeOutline, refreshOutline } from 'ionicons/icons';
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { lastQuizResult } from '@/quiz/session';
import { getPoseById } from '@/data/poses';
import { poseName } from '@/i18n';

const router = useRouter();
const { t, locale } = useI18n();

const summary = computed(() => lastQuizResult.value ?? {
  total: 0,
  correct: 0,
  incorrect: 0,
  missedPoseIds: [],
  accuracy: 0,
});

const missedPoses = computed(() => {
  locale.value;
  return summary.value.missedPoseIds
    .map((id) => getPoseById(id))
    .filter((pose): pose is NonNullable<typeof pose> => Boolean(pose));
});

const goHome = async () => {
  await router.push('/home');
};

const retrySession = async () => {
  await router.push({
    path: '/study',
    query: { reset: Date.now().toString() },
  });
};

const reviewPose = async (id: string) => {
  await router.push(`/poses/${id}`);
};
</script>

<style scoped>
.score-container {
  display: flex;
  justify-content: center;
  padding: 12px 0 32px;
}

.score-card {
  background: var(--ion-card-background);
  border-radius: 24px;
  padding: 32px 24px;
  width: 100%;
  max-width: 440px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.trophy-container {
  background: var(--yogalate-tip-bg);
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 24px;
}

.trophy-icon {
  font-size: 40px;
  color: var(--ion-color-primary);
}

.title {
  font-weight: 700;
  font-size: 32px;
  color: var(--ion-color-primary);
  margin: 0;
}

.subtitle {
  color: var(--yogalate-muted);
  margin: 8px 0 24px;
}

.score-circles {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-bottom: 32px;
}

.score-circle {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
}

.score-circle.correct {
  background: #dcfce7;
  color: #16a34a;
}

.score-circle.incorrect {
  background: #fee2e2;
  color: #ef4444;
}

.score-circle h2 {
  font-size: 36px;
  font-weight: 700;
  margin: 0;
}

.accuracy-bar {
  height: 8px;
  background: var(--yogalate-surface);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.accuracy-fill {
  height: 100%;
  background: var(--ion-color-primary);
}

.accuracy-text {
  color: var(--ion-color-primary);
  font-weight: 600;
}

.missed-section {
  text-align: left;
  margin-bottom: 24px;
}

.missed-section h3 {
  color: var(--ion-text-color);
}

.review-button {
  margin-bottom: 8px;
  --border-color: var(--ion-color-primary);
  --color: var(--ion-color-primary);
}

.action-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.home-button {
  --background: var(--ion-color-primary);
}

.retry-button {
  --border-color: var(--ion-color-primary);
  --color: var(--ion-color-primary);
}
</style>
