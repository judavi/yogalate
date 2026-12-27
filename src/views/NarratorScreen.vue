<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button :default-href="`/poses/${poseId}`" :text="t('common.back')" />
        </ion-buttons>
        <ion-title>{{ t('narrator.title') }}</ion-title>
      </ion-toolbar>
    </ion-header>

    <ion-content class="ion-padding" v-if="pose && content">
      <div class="player">
        <img :src="image" :alt="content.name" class="illustration" />
        <h2>{{ content.name }}</h2>
        <p class="sanskrit">{{ pose.sanskrit_name }}</p>
        <p class="mode">{{ snapshot.usingSpeechFallback ? t('narrator.usingSpeech') : t('narrator.usingClips') }}</p>

        <p v-if="pose.sides && snapshot.side" class="side">
          {{ snapshot.side === 'left' ? t('narrator.left') : t('narrator.right') }}
        </p>

        <div v-if="snapshot.status === 'holding' || snapshot.holdRemaining > 0" class="hold">
          {{ t('narrator.hold') }} · {{ snapshot.holdRemaining }}s
        </div>

        <p class="caption">{{ currentCaption }}</p>

        <div class="controls">
          <ion-button fill="clear" :aria-label="t('narrator.prev')" @click="engine?.previous()">
            <ion-icon :icon="playSkipBackOutline" />
          </ion-button>
          <ion-button class="play" :aria-label="isPlaying ? t('narrator.pause') : t('narrator.play')" @click="togglePlay">
            <ion-icon :icon="isPlaying ? pauseOutline : playOutline" />
          </ion-button>
          <ion-button fill="clear" :aria-label="t('narrator.next')" @click="engine?.next()">
            <ion-icon :icon="playSkipForwardOutline" />
          </ion-button>
          <ion-button fill="clear" :aria-label="t('narrator.repeat')" @click="engine?.repeat()">
            <ion-icon :icon="refreshOutline" />
          </ion-button>
        </div>

        <div class="speed-row">
          <span>{{ t('narrator.speed') }}</span>
          <ion-segment :value="String(snapshot.speed)" @ionChange="onSpeed">
            <ion-segment-button value="0.75"><ion-label>0.75x</ion-label></ion-segment-button>
            <ion-segment-button value="1"><ion-label>1x</ion-label></ion-segment-button>
            <ion-segment-button value="1.25"><ion-label>1.25x</ion-label></ion-segment-button>
          </ion-segment>
        </div>

        <ion-item>
          <ion-label>{{ t('narrator.voiceVolume') }}</ion-label>
          <ion-range
            :min="0"
            :max="1"
            :step="0.05"
            :value="snapshot.voiceVolume"
            @ionInput="onVoice"
          />
        </ion-item>
        <ion-item>
          <ion-label>{{ t('narrator.musicVolume') }}</ion-label>
          <ion-range
            :min="0"
            :max="1"
            :step="0.05"
            :value="snapshot.musicVolume"
            @ionInput="onMusicVolume"
          />
        </ion-item>

        <ion-select
          :label="t('narrator.musicTrack')"
          label-placement="stacked"
          interface="popover"
          :value="snapshot.musicTrackId ?? ''"
          :disabled="!musicTracks.length"
          @ionChange="onTrack"
        >
          <ion-select-option value="">{{ t('narrator.noMusic') }}</ion-select-option>
          <ion-select-option v-for="track in musicTracks" :key="track.id" :value="track.id">
            {{ track.title }}
          </ion-select-option>
        </ion-select>

        <ol class="steps">
          <li
            v-for="(step, index) in steps"
            :key="step.id"
            :class="{ active: index === snapshot.stepIndex }"
          >
            <strong>{{ t(`narrator.steps.${step.id}`) }}</strong>
            <span>{{ step.text }}</span>
          </li>
        </ol>

        <div class="notes">
          <h3>{{ t('narrator.breath') }}</h3>
          <p>{{ content.narrator.breath }}</p>
          <h3>{{ t('narrator.cautions') }}</h3>
          <p>{{ content.narrator.cautions }}</p>
        </div>

        <p v-if="snapshot.status === 'completed'" class="complete">{{ t('narrator.complete') }}</p>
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
  IonIcon,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonRange,
  IonItem,
  IonSelect,
  IonSelectOption,
  onIonViewWillLeave,
} from '@ionic/vue';
import {
  playOutline,
  pauseOutline,
  playSkipBackOutline,
  playSkipForwardOutline,
  refreshOutline,
} from 'ionicons/icons';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { App } from '@capacitor/app';
import { getPoseById, getPoseImage } from '@/data/poses';
import { currentLocale, poseContent } from '@/i18n';
import { AudioEngine, type MusicTrack } from '@/audio/audioEngine';
import { buildNarratorSteps, createNarratorSnapshot, type NarratorSnapshot, type PlaybackSpeed } from '@/audio/narratorState';

const route = useRoute();
const router = useRouter();
const { t, locale } = useI18n();

const poseId = computed(() => String(route.params.id ?? ''));
const pose = computed(() => getPoseById(poseId.value));
const content = computed(() => {
  locale.value;
  return pose.value ? poseContent(pose.value.id) : undefined;
});
const image = computed(() => (pose.value ? getPoseImage(pose.value) : ''));
const steps = computed(() => (content.value ? buildNarratorSteps(content.value.narrator) : []));
const snapshot = ref<NarratorSnapshot>(createNarratorSnapshot());
const musicTracks = ref<MusicTrack[]>([]);
const engine = ref<AudioEngine | null>(null);
let appListener: { remove: () => Promise<void> } | null = null;

const isPlaying = computed(() => snapshot.value.status === 'playing' || snapshot.value.status === 'holding');
const currentCaption = computed(() => steps.value[snapshot.value.stepIndex]?.text ?? '');

const setupEngine = async () => {
  engine.value?.dispose();
  if (!pose.value || !content.value) {
    await router.replace('/poses');
    return;
  }
  const nextEngine = new AudioEngine({
    locale: currentLocale(),
    poseId: pose.value.id,
    steps: steps.value,
    holdSeconds: pose.value.defaultHoldSeconds,
    sides: pose.value.sides,
    onChange: (state) => {
      snapshot.value = state;
    },
  });
  await nextEngine.init();
  engine.value = nextEngine;
  musicTracks.value = nextEngine.getMusicTracks();
  snapshot.value = nextEngine.getState();
};

const togglePlay = async () => {
  if (!engine.value) return;
  if (isPlaying.value) engine.value.pause();
  else await engine.value.play();
};

const onSpeed = (event: CustomEvent) => {
  const value = Number(event.detail.value) as PlaybackSpeed;
  engine.value?.setSpeed(value);
};

const onVoice = (event: CustomEvent) => {
  engine.value?.setVoiceVolume(Number(event.detail.value));
};

const onMusicVolume = (event: CustomEvent) => {
  engine.value?.setMusicVolume(Number(event.detail.value));
};

const onTrack = async (event: CustomEvent) => {
  const value = String(event.detail.value ?? '');
  await engine.value?.setMusicTrack(value || null);
};

onMounted(async () => {
  await setupEngine();
  appListener = await App.addListener('appStateChange', ({ isActive }) => {
    if (!isActive) engine.value?.pause();
  });
});

watch([poseId, locale], async () => {
  await setupEngine();
});

onIonViewWillLeave(() => {
  engine.value?.pause();
});

onBeforeUnmount(async () => {
  engine.value?.dispose();
  await appListener?.remove();
});
</script>

<style scoped>
.player {
  max-width: 560px;
  margin: 0 auto 32px;
}

.illustration {
  width: 100%;
  max-height: 160px;
  object-fit: contain;
  background: var(--yogalate-illustration-surface);
  border-radius: 20px;
}

h2 {
  margin: 16px 0 4px;
  color: var(--ion-color-primary);
  text-align: center;
}

.sanskrit,
.mode,
.side,
.caption {
  text-align: center;
  color: var(--yogalate-muted);
}

.hold {
  text-align: center;
  font-size: 28px;
  font-weight: 700;
  color: var(--ion-color-primary);
  margin: 8px 0;
}

.caption {
  color: var(--ion-text-color);
  font-size: 16px;
  line-height: 1.5;
}

.steps {
  list-style: none;
  padding: 0;
}

.steps li {
  padding: 10px 12px;
  border-radius: 12px;
  margin-bottom: 8px;
  background: var(--yogalate-surface);
  color: var(--ion-text-color);
}

.steps li.active {
  outline: 2px solid var(--ion-color-primary);
  background: var(--yogalate-tip-bg);
}

.steps strong {
  display: block;
  color: var(--ion-color-primary);
  margin-bottom: 4px;
}

.controls {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 8px;
  margin: 12px 0;
}

.play {
  --background: var(--ion-color-primary);
  --border-radius: 50%;
  width: 64px;
  height: 64px;
}

.speed-row {
  margin: 12px 0;
}

.notes h3 {
  color: var(--ion-color-primary);
  margin-bottom: 4px;
}

.complete {
  text-align: center;
  font-weight: 700;
  color: var(--ion-color-primary);
}
</style>
