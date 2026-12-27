<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-title>{{ t('practice.title') }}</ion-title>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding">
      <p class="subtitle">{{ t('practice.subtitle') }}</p>

      <section class="panel">
        <h2>{{ t('practice.sequences') }}</h2>
        <p>{{ t('practice.sequencesHelp') }}</p>
        <SequenceCard
          v-for="sequence in sequences"
          :key="sequence.id"
          :sequence="sequence"
        />
      </section>

      <section class="panel">
        <h2>{{ t('practice.quiz') }}</h2>
        <p>{{ t('practice.quizHelp') }}</p>
        <ion-button expand="block" class="primary-button" @click="router.push('/study')">
          {{ t('practice.startQuiz') }}
        </ion-button>
      </section>

      <section class="panel">
        <h2>{{ t('practice.guided') }}</h2>
        <p>{{ t('practice.guidedHelp') }}</p>
        <ion-list>
          <ion-item
            v-for="pose in poses"
            :key="pose.id"
            button
            :detail="true"
            @click="router.push(`/poses/${pose.id}/practice`)"
          >
            <ion-thumbnail slot="start">
              <img :src="getPoseImage(pose)" :alt="poseName(pose.id)" />
            </ion-thumbnail>
            <ion-label>
              <h3>{{ poseName(pose.id) }}</h3>
              <p>{{ pose.sanskrit_name }}</p>
            </ion-label>
          </ion-item>
        </ion-list>
      </section>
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
  IonButton,
  IonList,
  IonItem,
  IonThumbnail,
  IonLabel,
} from '@ionic/vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { poses, getPoseImage } from '@/data/poses';
import { sequences } from '@/data/sequences';
import { poseName } from '@/i18n';
import SequenceCard from '@/components/SequenceCard.vue';

const router = useRouter();
const { t, locale } = useI18n();
locale.value;
</script>

<style scoped>
.subtitle,
.panel p {
  color: var(--yogalate-muted);
}

.panel {
  background: var(--ion-card-background);
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 16px;
}

.panel h2 {
  margin: 0 0 8px;
  color: var(--ion-color-primary);
}

.primary-button {
  --background: var(--ion-color-primary);
  margin-top: 8px;
}

ion-thumbnail {
  --border-radius: 12px;
  background: var(--yogalate-illustration-surface);
}

ion-thumbnail img {
  object-fit: contain;
  background: var(--yogalate-illustration-surface);
}
</style>
