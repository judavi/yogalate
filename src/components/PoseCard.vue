<template>
  <button
    class="pose-card"
    type="button"
    :aria-label="ariaLabel"
    @click="goToDetail"
  >
    <div class="image-container">
      <img :src="imagePath" :alt="poseName" class="pose-image" />
    </div>
    <h3 class="pose-name">{{ poseName }}</h3>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';

const props = defineProps<{
  poseId: string;
  poseName: string;
  imagePath: string;
}>();

const router = useRouter();
const { t } = useI18n();

const ariaLabel = computed(() => t('library.openPose', { name: props.poseName }));

const goToDetail = async () => {
  await router.push(`/poses/${props.poseId}`);
};
</script>

<style scoped>
.pose-card {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  cursor: pointer;
  text-align: center;
  color: var(--ion-text-color);
}

.pose-card:focus-visible {
  outline: 2px solid var(--ion-color-primary);
  outline-offset: 3px;
  border-radius: 16px;
}

.image-container {
  background: var(--yogalate-illustration-surface);
  border-radius: 20px;
  padding: 12px;
  width: 100%;
  aspect-ratio: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.pose-image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  background: var(--yogalate-illustration-surface);
}

.pose-name {
  margin: 10px 4px 0;
  font-size: 14px;
  font-weight: 600;
  color: var(--ion-text-color);
  line-height: 1.3;
}
</style>
