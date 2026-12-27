<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-title>{{ t('progress.title') }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <p v-if="!state.sessions.length" class="empty">{{ t('progress.empty') }}</p>
      <template v-else>
        <div class="stats">
          <div>
            <strong>{{ state.sessions.length }}</strong>
            <span>{{ t('progress.sessions') }}</span>
          </div>
          <div>
            <strong>{{ best }}%</strong>
            <span>{{ t('progress.bestAccuracy') }}</span>
          </div>
          <div>
            <strong>{{ state.sessions[0].accuracy }}%</strong>
            <span>{{ t('progress.lastScore') }}</span>
          </div>
        </div>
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
import { bestAccuracy, loadProgress, type ProgressState } from '@/services/progress';

const { t, locale } = useI18n();
const state = ref<ProgressState>({ sessions: [] });
const best = computed(() => bestAccuracy(state.value));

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
  grid-template-columns: repeat(3, 1fr);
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
