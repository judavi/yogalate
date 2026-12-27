<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-title>{{ t('library.title') }}</ion-title>
      </ion-toolbar>
      <ion-toolbar>
        <ion-searchbar
          :placeholder="t('library.search')"
          :value="query"
          debounce="150"
          @ionInput="onSearch"
        />
      </ion-toolbar>
    </ion-header>

    <ion-content :fullscreen="true" class="ion-padding">
      <div class="hero-section">
        <img src="/hero.png" :alt="t('library.title')" class="hero-image" />
      </div>

      <div class="toolbar-row">
        <p class="pose-count">{{ t('library.poseCount', { count: filteredPoses.length }) }}</p>
        <ion-segment :value="nameMode" @ionChange="onNameMode">
          <ion-segment-button value="sanskrit">
            <ion-label>{{ t('library.sanskrit') }}</ion-label>
          </ion-segment-button>
          <ion-segment-button value="localized">
            <ion-label>{{ t('library.english') }}</ion-label>
          </ion-segment-button>
        </ion-segment>
      </div>

      <div class="chip-row" role="list">
        <ion-chip
          :outline="category !== 'all'"
          :color="category === 'all' ? 'primary' : undefined"
          @click="category = 'all'"
        >
          {{ t('library.allCategories') }}
        </ion-chip>
        <ion-chip
          v-for="item in categories"
          :key="item"
          :outline="category !== item"
          :color="category === item ? 'primary' : undefined"
          @click="category = item"
        >
          {{ t(`categories.${item}`) }}
        </ion-chip>
      </div>

      <p v-if="!filteredPoses.length" class="empty">{{ t('library.empty') }}</p>

      <ion-grid>
        <ion-row>
          <ion-col
            v-for="pose in filteredPoses"
            :key="pose.id"
            size="6"
            size-md="4"
            size-lg="3"
          >
            <pose-card
              :pose-id="pose.id"
              :pose-name="displayName(pose)"
              :image-path="getPoseImage(pose)"
            />
          </ion-col>
        </ion-row>
      </ion-grid>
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
  IonGrid,
  IonRow,
  IonCol,
  IonSearchbar,
  IonChip,
  IonSegment,
  IonSegmentButton,
  IonLabel,
} from '@ionic/vue';
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import PoseCard from '@/components/PoseCard.vue';
import { getPoseImage, searchPoses } from '@/data/poses';
import { POSE_CATEGORIES, type Pose, type PoseCategory } from '@/types/pose';
import { loadNameMode, poseName, saveNameMode, type NameMode } from '@/i18n';

const { t, locale } = useI18n();
const query = ref('');
const category = ref<'all' | PoseCategory>('all');
const nameMode = ref<NameMode>('sanskrit');
const categories = POSE_CATEGORIES;

const names = computed(() => {
  locale.value;
  return Object.fromEntries(
    searchPoses('', 'all', {}).map((pose) => [pose.id, poseName(pose.id)]),
  );
});

const filteredPoses = computed(() => searchPoses(query.value, category.value, names.value));

const displayName = (pose: Pose) => (
  nameMode.value === 'sanskrit' ? pose.sanskrit_name : poseName(pose.id)
);

const onSearch = (event: CustomEvent) => {
  query.value = String(event.detail.value ?? '');
};

const onNameMode = async (event: CustomEvent) => {
  const value = event.detail.value === 'localized' ? 'localized' : 'sanskrit';
  nameMode.value = value;
  await saveNameMode(value);
};

onMounted(async () => {
  nameMode.value = await loadNameMode();
});
</script>

<style scoped>
.hero-section {
  position: relative;
  margin: -16px -16px 20px -16px;
}

.hero-image {
  width: 100%;
  height: 96px;
  object-fit: cover;
}

.toolbar-row {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 12px 0;
}

.pose-count {
  margin: 0;
  color: var(--yogalate-muted);
  font-size: 14px;
}

.chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-bottom: 12px;
}

.empty {
  text-align: center;
  color: var(--yogalate-muted);
}

ion-segment {
  width: 100%;
}
</style>
