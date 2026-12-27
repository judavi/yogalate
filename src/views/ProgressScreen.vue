<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-title>{{ t('progress.title') }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <p v-if="!state.sessions.length && !state.practices.length" class="empty">{{ t('progress.empty') }}</p>
      <template v-else>
        <div class="stats">
          <div>
            <strong>{{ state.sessions.length }}</strong>
            <span>{{ t('progress.sessions') }}</span>
          </div>
          <div>
            <strong>{{ state.sessions.length ? best : 0 }}%</strong>
            <span>{{ t('progress.bestAccuracy') }}</span>
          </div>
          <div>
            <strong>{{ state.practices.length }}</strong>
            <span>{{ t('progress.practices') }}</span>
          </div>
          <div>
            <strong>{{ practiceMinutes }}</strong>
            <span>{{ t('progress.practiceMinutes') }}</span>
          </div>
        </div>

        <template v-if="state.practices.length">
          <h2>{{ t('progress.recentPractices') }}</h2>
          <ion-list>
            <ion-item v-for="practice in state.practices" :key="practice.completedAt">
              <ion-label>
                <h3>
                  {{ t('progress.practiceLine', {
                    name: sequenceTitle(practice.sequenceId),
                    poses: practice.posesCompleted,
                    minutes: Math.max(1, Math.round(practice.durationSeconds / 60)),
                  }) }}
                </h3>
                <p>{{ formatDate(practice.completedAt) }}</p>
              </ion-label>
            </ion-item>
          </ion-list>
        </template>

        <template v-if="state.sessions.length">
          <h2>{{ t('progress.recent') }}</h2>
          <ion-list>
            <ion-item v-for="session in state.sessions" :key="session.completedAt">
              <ion-label>
                <h3>{{ t('progress.sessionLine', { correct: session.correct, total: session.total, accuracy: session.accuracy }) }}</h3>
                <p>{{ formatDate(session.completedAt) }}</p>
              </ion-label>
            </ion-item>
          </ion-list>
        </template>
      </template>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonList,
  IonItem,
  IonLabel,
  onIonViewWillEnter,
} from '@ionic/vue';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { bestAccuracy, loadProgress, totalPracticeMinutes, type ProgressState } from '@/services/progress';
import { sequenceTitle } from '@/i18n';

const { t, locale } = useI18n();
const state = ref<ProgressState>({ sessions: [], practices: [] });
const best = computed(() => bestAccuracy(state.value));
const practiceMinutes = computed(() => totalPracticeMinutes(state.value));

const formatDate = (value: string) => new Date(value).toLocaleString(locale.value);

onIonViewWillEnter(async () => {
  state.value = await loadProgress();
});
</script>

<style scoped>
.empty {
  color: var(--yogalate-muted);
  text-align: center;
  margin-top: 48px;
}

.stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin-bottom: 24px;
}

.stats div {
  background: var(--ion-card-background);
  border-radius: 16px;
  padding: 16px 8px;
  text-align: center;
}

.stats strong {
  display: block;
  font-size: 22px;
  color: var(--ion-color-primary);
}

.stats span {
  color: var(--yogalate-muted);
  font-size: 12px;
}

h2 {
  color: var(--ion-text-color);
}
</style>
