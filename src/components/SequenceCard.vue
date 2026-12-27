<template>
  <button
    class="sequence-card"
    type="button"
    :aria-label="t('practice.openSequence', { name: title })"
    @click="openSequence"
  >
    <div class="thumbs">
      <img
        v-for="pose in previewPoses"
        :key="pose.id"
        :src="getPoseImage(pose)"
        :alt="poseName(pose.id)"
      />
    </div>
    <div class="copy">
      <h3>{{ title }}</h3>
      <p class="goal">{{ goal }}</p>
      <p class="meta">
        {{ t(`difficulty.${sequence.difficulty}`) }}
        · {{ t('sequences.duration', { minutes }) }}
        · {{ t('sequences.poseCount', { count: poseCount }) }}
        · {{ t('sequences.stepCount', { count: sequence.steps.length }) }}
      </p>
      <div class="tags">
        <span v-for="tag in tags" :key="tag">{{ tag }}</span>
      </div>
    </div>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { getPoseImage } from '@/data/poses';
import { getSequencePoses, sequenceDurationMinutes } from '@/data/sequences';
import { poseName, sequenceContent } from '@/i18n';
import type { YogaSequence } from '@/types/sequence';

const props = defineProps<{
  sequence: YogaSequence;
}>();

const router = useRouter();
const { t, locale } = useI18n();

const content = computed(() => {
  locale.value;
  return sequenceContent(props.sequence.id);
});
const title = computed(() => content.value?.title ?? props.sequence.id);
const goal = computed(() => content.value?.goal ?? '');
const tags = computed(() => content.value?.tags ?? []);
const previewPoses = computed(() => getSequencePoses(props.sequence).slice(0, 4));
const poseCount = computed(() => getSequencePoses(props.sequence).length);
const minutes = computed(() => sequenceDurationMinutes(props.sequence));

const openSequence = async () => {
  await router.push(`/sequences/${props.sequence.id}`);
};
</script>

<style scoped>
.sequence-card {
  display: block;
  width: 100%;
  margin: 0 0 12px;
  padding: 12px;
  border: 0;
  border-radius: 16px;
  background: var(--yogalate-surface);
  text-align: left;
  color: var(--ion-text-color);
  cursor: pointer;
}

.sequence-card:focus-visible {
  outline: 2px solid var(--ion-color-primary);
  outline-offset: 3px;
}

.thumbs {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-bottom: 10px;
}

.thumbs img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: contain;
  background: var(--ion-card-background);
  border-radius: 12px;
  padding: 6px;
}

.copy h3 {
  margin: 0 0 4px;
  color: var(--ion-color-primary);
  font-size: 18px;
}

.goal,
.meta {
  margin: 0 0 6px;
  color: var(--yogalate-muted);
  font-size: 14px;
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tags span {
  background: var(--yogalate-tip-bg);
  color: var(--ion-color-primary);
  border-radius: 999px;
  padding: 4px 8px;
  font-size: 12px;
  font-weight: 600;
}
</style>
