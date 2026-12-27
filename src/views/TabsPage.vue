<template>
  <ion-page>
    <ion-tabs>
      <ion-router-outlet />
      <ion-tab-bar slot="bottom">
        <ion-tab-button tab="home" href="/home">
          <ion-icon :icon="homeOutline" />
          <ion-label>{{ t('tabs.home') }}</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="library" href="/poses">
          <ion-icon :icon="libraryOutline" />
          <ion-label>{{ t('tabs.library') }}</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="practice" href="/practice">
          <ion-icon :icon="playOutline" />
          <ion-label>{{ t('tabs.practice') }}</ion-label>
        </ion-tab-button>
        <ion-tab-button tab="progress" href="/progress">
          <ion-icon :icon="statsChartOutline" />
          <ion-label>{{ t('tabs.progress') }}</ion-label>
        </ion-tab-button>
      </ion-tab-bar>
    </ion-tabs>
  </ion-page>
</template>

<script setup lang="ts">
import {
  IonPage,
  IonTabs,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonIcon,
  IonLabel,
} from '@ionic/vue';
import { homeOutline, libraryOutline, playOutline, statsChartOutline } from 'ionicons/icons';
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
</script>
