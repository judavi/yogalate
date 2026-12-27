<template>
  <ion-page>
    <ion-content :fullscreen="true">
      <div class="hero-banner">
        <img src="/hero.png" :alt="t('home.title')" class="hero-image" />
        <div class="hero-overlay"></div>
      </div>

      <div class="welcome-content">
        <h1 class="welcome-title">{{ t('home.title') }}</h1>
        <p class="welcome-description">{{ t('home.description') }}</p>
        <LanguageSelector />
      </div>

      <button
        v-if="featured && featuredContent"
        class="featured-card"
        type="button"
        @click="goToFeatured"
      >
        <p class="featured-kicker">{{ t('home.featuredSequence') }}</p>
        <h2>{{ featuredContent.title }}</h2>
        <p>{{ featuredContent.goal }} · {{ t('sequences.duration', { minutes: featuredMinutes }) }}</p>
        <div class="featured-thumbs">
          <img
            v-for="pose in featuredPoses"
            :key="pose.id"
            :src="getPoseImage(pose)"
            :alt="poseName(pose.id)"
          />
        </div>
        <span>{{ t('home.startFeatured') }}</span>
      </button>

      <div class="action-buttons">
        <ion-button expand="block" class="start-button" @click="goToStudy">
          <ion-icon :icon="playOutline" slot="start"></ion-icon>
          {{ t('home.startQuiz') }}
        </ion-button>
        <ion-button expand="block" fill="outline" class="library-button" @click="goToPoses">
          <ion-icon :icon="libraryOutline" slot="start"></ion-icon>
          {{ t('home.openLibrary') }}
        </ion-button>
        <ion-button expand="block" fill="outline" class="library-button" @click="goToPractice">
          <ion-icon :icon="headsetOutline" slot="start"></ion-icon>
          {{ t('home.openPractice') }}
        </ion-button>
        <ion-button expand="block" fill="clear" class="support-button" @click="openSupportLink">
          <ion-icon :icon="heartOutline" slot="start"></ion-icon>
          {{ t('home.support') }}
        </ion-button>
      </div>
    </ion-content>
  </ion-page>
</template>

<script setup lang="ts">
import { IonPage, IonContent, IonButton, IonIcon } from '@ionic/vue';
import { playOutline, libraryOutline, heartOutline, headsetOutline } from 'ionicons/icons';
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { Browser } from '@capacitor/browser';
import LanguageSelector from '@/components/LanguageSelector.vue';
import { getPoseImage } from '@/data/poses';
import { getFeaturedSequence, getSequencePoses, sequenceDurationMinutes } from '@/data/sequences';
import { poseName, sequenceContent } from '@/i18n';

const router = useRouter();
const { t, locale } = useI18n();
const featured = getFeaturedSequence();
const featuredContent = computed(() => {
  locale.value;
  return featured ? sequenceContent(featured.id) : undefined;
});
const featuredPoses = computed(() => (featured ? getSequencePoses(featured).slice(0, 4) : []));
const featuredMinutes = computed(() => (featured ? sequenceDurationMinutes(featured) : 0));

const goToStudy = async () => {
  await router.push('/study');
};

const goToPoses = async () => {
  await router.push('/poses');
};

const goToPractice = async () => {
  await router.push('/practice');
};

const goToFeatured = async () => {
  if (!featured) return;
  await router.push(`/sequences/${featured.id}`);
};

const openSupportLink = async () => {
  await Browser.open({ url: 'https://buymeacoffee.com/judavi' });
};
</script>

<style scoped>
.hero-banner {
  position: relative;
  width: 100%;
  height: 22vh;
  min-height: 140px;
  max-height: 180px;
  overflow: hidden;
}

.hero-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(rgba(0, 0, 0, 0.15), rgba(0, 0, 0, 0.35));
}

.welcome-content {
  padding: 24px 24px 8px;
  text-align: center;
  background: var(--ion-background-color);
  margin-top: -28px;
  position: relative;
  border-radius: 28px 28px 0 0;
}

.welcome-title {
  font-weight: 700;
  font-size: 32px;
  color: var(--ion-color-primary);
  margin: 0 0 12px 0;
}

.welcome-description {
  font-size: 16px;
  line-height: 1.6;
  color: var(--yogalate-muted);
  margin: 0 0 16px;
  padding: 0 8px;
}

.featured-card {
  display: block;
  width: calc(100% - 48px);
  margin: 8px 24px 0;
  padding: 16px;
  border: 0;
  border-radius: 16px;
  background: var(--yogalate-surface);
  text-align: left;
  color: var(--ion-text-color);
}

.featured-kicker {
  margin: 0 0 4px;
  color: var(--ion-color-primary);
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.featured-card h2 {
  margin: 0 0 4px;
  color: var(--ion-text-color);
  font-size: 20px;
}

.featured-card p {
  margin: 0 0 10px;
  color: var(--yogalate-muted);
}

.featured-thumbs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-bottom: 10px;
}

.featured-thumbs img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: contain;
  background: var(--ion-card-background);
  border-radius: 12px;
  padding: 6px;
}

.featured-card span {
  color: var(--ion-color-primary);
  font-weight: 700;
}

.action-buttons {
  padding: 16px 24px 32px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  background: var(--ion-background-color);
}

ion-button {
  height: 52px;
  font-weight: 600;
  font-size: 16px;
  --border-radius: 12px;
}

.start-button {
  --background: var(--ion-color-primary);
}

.library-button {
  --border-color: var(--ion-color-primary);
  --color: var(--ion-color-primary);
  --border-width: 2px;
}

.support-button {
  --color: var(--ion-text-color);
}
</style>
