<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/practice" :text="t('common.back')" />
        </ion-buttons>
        <ion-title>{{ sequence ? title : t('sequences.preview') }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div v-if="sequence && content" class="preview">
        <p class="goal">{{ content.goal }}</p>
        <p class="description">{{ content.description }}</p>
        <p class="meta">
          {{ t(`difficulty.${sequence.difficulty}`) }}
          · {{ t('sequences.totalDuration', { minutes }) }}
          · {{ t('sequences.poseCount', { count: uniquePoseCount }) }}
          · {{ t('sequences.stepCount', { count: sequence.steps.length }) }}
        </p>
        <div class="tags">
          <ion-chip v-for="tag in content.tags" :key="tag">{{ tag }}</ion-chip>
        </div>

        <ion-button expand="block" class="start-button" @click="startSequence">
          {{ t('sequences.start') }}
        </ion-button>

        <h2>{{ t('sequences.poses') }}</h2>
        <ol class="steps">
          <li v-for="(step, index) in resolvedSteps" :key="`${step.poseId}-${index}`">
            <img :src="poseImage(step.poseId)" :alt="poseName(step.poseId)" />
            <div>
              <strong>{{ index + 1 }}. {{ poseName(step.poseId) }}</strong>
              <p>{{ poseSanskrit(step.poseId) }}</p>
              <p>{{ t('sequences.hold', { seconds: step.holdSeconds }) }}<span v-if="step.sides"> · {{ t('sequences.sides') }}</span></p>
              <p class="cue">{{ content.steps[index]?.transitionCue }}</p>
            </div>
          </li>
        </ol>

        <ion-button expand="block" class="start-button" @click="startSequence">
          {{ t('sequences.start') }}
        </ion-button>
      </div>
      <div v-else class="missing">
        <p>{{ t('sequences.notFound') }}</p>
        <ion-button @click="router.push('/practice')">{{ t('sequences.backToPractice') }}</ion-button>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonPage,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonContent,
  IonButton,
  IonChip,
} from '@ionic/vue';
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { getPoseById, getPoseImage } from '@/data/poses';
import { getSequenceById, getSequencePoses, resolveSequenceSteps, sequenceDurationMinutes } from '@/data/sequences';
import { poseName, sequenceContent } from '@/i18n';

const route = useRoute();
const router = useRouter();
const { t, locale } = useI18n();

const sequence = computed(() => getSequenceById(String(route.params.id ?? '')));
const content = computed(() => {
  locale.value;
  return sequence.value ? sequenceContent(sequence.value.id) : undefined;
});
const title = computed(() => content.value?.title ?? sequence.value?.id ?? '');
const resolvedSteps = computed(() => (sequence.value ? resolveSequenceSteps(sequence.value) : []));
const minutes = computed(() => (sequence.value ? sequenceDurationMinutes(sequence.value) : 0));
const uniquePoseCount = computed(() => (sequence.value ? getSequencePoses(sequence.value).length : 0));

const poseImage = (poseId: string) => {
  const pose = getPoseById(poseId);
  return pose ? getPoseImage(pose) : '';
};

const poseSanskrit = (poseId: string) => getPoseById(poseId)?.sanskrit_name ?? '';

const startSequence = async () => {
  if (!sequence.value) return;
  await router.push(`/sequences/${sequence.value.id}/play`);
};
</script>

<style scoped>
.preview {
  max-width: 560px;
  margin: 0 auto 24px;
}

.goal {
  margin: 0;
  color: var(--ion-color-primary);
  font-weight: 700;
}

.description,
.meta,
.cue,
.steps p {
  color: var(--yogalate-muted);
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin: 8px 0 16px;
}

.start-button {
  --background: var(--ion-color-primary);
  --border-radius: 12px;
  height: 52px;
  font-weight: 600;
  margin: 8px 0 20px;
}

h2 {
  color: var(--ion-text-color);
  font-size: 18px;
}

.steps {
  list-style: none;
  padding: 0;
  margin: 0 0 16px;
}

.steps li {
  display: grid;
  grid-template-columns: 72px 1fr;
  gap: 12px;
  background: var(--yogalate-surface);
  border-radius: 16px;
  padding: 10px;
  margin-bottom: 10px;
}

.steps img {
  width: 72px;
  height: 72px;
  object-fit: contain;
  background: var(--ion-card-background);
  border-radius: 12px;
}

.steps strong {
  color: var(--ion-text-color);
}

.steps p {
  margin: 4px 0 0;
  font-size: 13px;
}

.missing {
  text-align: center;
  padding: 48px 16px;
}
</style>
