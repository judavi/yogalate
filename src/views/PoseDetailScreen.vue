<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/poses" :text="t('common.back')" />
        </ion-buttons>
        <ion-title>{{ pose ? displayName : t('detail.notFound') }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding">
      <div class="content-container" v-if="pose && content">
        <div class="pose-card">
          <div class="image-container">
            <img :src="image" :alt="content.name" class="pose-illustration" />
          </div>

          <div class="pose-names">
            <h2 class="sanskrit-name">{{ pose.sanskrit_name }}</h2>
            <h3 class="english-name">{{ content.name }}</h3>
            <p class="meta">
              {{ t(`categories.${pose.category}`) }} · {{ t(`difficulty.${pose.difficulty}`) }}
            </p>
            <p class="meta">{{ t('detail.hold', { seconds: pose.defaultHoldSeconds }) }}</p>
            <p v-if="pose.sides" class="meta">{{ t('detail.sides') }}</p>
          </div>

          <div class="cues-section">
            <h4 class="cues-title">
              <ion-icon :icon="bulbOutline"></ion-icon>
              {{ t('detail.tips') }}
            </h4>
            <ul class="cues-list">
              <li v-for="(cue, index) in content.cues" :key="index">
                <ion-icon :icon="checkmarkCircleOutline"></ion-icon>
                {{ cue }}
              </li>
            </ul>
          </div>

          <ion-button expand="block" class="practice-button" @click="goToPractice">
            <ion-icon :icon="headsetOutline" slot="start"></ion-icon>
            {{ t('detail.listenPractice') }}
          </ion-button>

          <div class="related" v-if="related.length">
            <h4>{{ t('detail.related') }}</h4>
            <ion-chip
              v-for="item in related"
              :key="item.id"
              @click="openRelated(item.id)"
            >
              {{ poseName(item.id) }}
            </ion-chip>
          </div>
        </div>
      </div>
      <div v-else class="missing">
        <p>{{ t('detail.notFound') }}</p>
        <ion-button @click="router.push('/poses')">{{ t('detail.backToLibrary') }}</ion-button>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonPage,
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButton,
  IonButtons,
  IonBackButton,
  IonIcon,
  IonChip,
} from '@ionic/vue';
import { bulbOutline, checkmarkCircleOutline, headsetOutline } from 'ionicons/icons';
import { computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { getPoseById, getPoseImage, getRelatedPoses } from '@/data/poses';
import { poseContent, poseName } from '@/i18n';

const router = useRouter();
const route = useRoute();
const { t, locale } = useI18n();

const pose = computed(() => getPoseById(String(route.params.id ?? '')));
const content = computed(() => {
  locale.value;
  return pose.value ? poseContent(pose.value.id) : undefined;
});
const image = computed(() => (pose.value ? getPoseImage(pose.value) : ''));
const related = computed(() => (pose.value ? getRelatedPoses(pose.value) : []));
const displayName = computed(() => content.value?.name ?? pose.value?.sanskrit_name ?? '');

const goToPractice = async () => {
  if (!pose.value) return;
  await router.push(`/poses/${pose.value.id}/practice`);
};

const openRelated = async (id: string) => {
  await router.push(`/poses/${id}`);
};
</script>

<style scoped>
.content-container {
  display: flex;
  justify-content: center;
  padding-bottom: 24px;
}

.pose-card {
  background: var(--ion-card-background);
  border-radius: 24px;
  width: 100%;
  max-width: 520px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.image-container {
  width: 100%;
  height: 220px;
  background: var(--yogalate-illustration-surface);
}

.pose-illustration {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 24px;
  background: var(--yogalate-illustration-surface);
}

.pose-names {
  padding: 24px 24px 8px;
  text-align: center;
}

.sanskrit-name {
  font-weight: 700;
  font-size: 28px;
  color: var(--ion-color-primary);
  margin: 0;
}

.english-name {
  font-weight: 500;
  font-size: 18px;
  color: var(--yogalate-muted);
  margin: 8px 0 0 0;
}

.meta {
  margin: 8px 0 0;
  color: var(--yogalate-muted);
  font-size: 14px;
}

.cues-section {
  padding: 16px 24px 8px;
}

.cues-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
  font-size: 18px;
  color: var(--ion-color-primary);
  margin: 0 0 16px 0;
}

.cues-list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.cues-list li {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 16px;
  background: var(--yogalate-tip-bg);
  border-radius: 12px;
  margin-bottom: 8px;
  color: var(--ion-text-color);
  line-height: 1.4;
}

.cues-list li ion-icon {
  color: var(--ion-color-primary);
  font-size: 20px;
  flex-shrink: 0;
  margin-top: 2px;
}

.practice-button {
  margin: 16px 24px 8px;
  height: 56px;
  --background: var(--ion-color-primary);
  --border-radius: 12px;
  font-weight: 600;
}

.related {
  padding: 8px 24px 24px;
}

.related h4 {
  color: var(--ion-color-primary);
}

.missing {
  text-align: center;
  padding: 48px 16px;
  color: var(--ion-text-color);
}
</style>
