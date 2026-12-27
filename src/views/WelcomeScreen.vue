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
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { Browser } from '@capacitor/browser';
import LanguageSelector from '@/components/LanguageSelector.vue';

const router = useRouter();
const { t } = useI18n();

const goToStudy = async () => {
  await router.push('/study');
};

const goToPoses = async () => {
  await router.push('/poses');
};

const goToPractice = async () => {
  await router.push('/practice');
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
