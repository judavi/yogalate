<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button :default-href="`/sequences/${sequenceId}`" :text="t('common.back')" />
        </ion-buttons>
        <ion-title>{{ t('sequences.playerTitle') }}</ion-title>
      </ion-toolbar>
      <ion-progress-bar :value="progressValue" />
    </ion-header>

    <ion-content class="ion-padding">
      <div v-if="completed" class="summary">
        <h2>{{ t('sequences.completeTitle') }}</h2>
        <p>{{ t('sequences.completeSubtitle', { name: sequenceTitleText }) }}</p>
        <div class="stats">
          <div>
            <strong>{{ practiceClock }}</strong>
            <span>{{ t('sequences.timePracticed') }}</span>
          </div>
          <div>
            <strong>{{ snapshot.poseCount }}</strong>
            <span>{{ t('sequences.posesCompleted') }}</span>
          </div>
        </div>
        <ion-button expand="block" class="primary-button" @click="practiceAgain">
          {{ t('sequences.practiceAgain') }}
        </ion-button>
        <ion-button expand="block" fill="outline" class="secondary-button" @click="router.push('/progress')">
          {{ t('sequences.viewProgress') }}
        </ion-button>
      </div>

      <div v-else-if="sequence && pose && content" class="player">
        <p class="progress-label">{{ t('sequences.progress', { current: snapshot.poseIndex + 1, total: snapshot.poseCount }) }}</p>
        <img :src="image" :alt="content.name" class="illustration" />
        <h2>{{ content.name }}</h2>
        <p class="sanskrit">{{ pose.sanskrit_name }}</p>

        <p v-if="currentStep?.sides && snapshot.narrator.side" class="side">
          {{ snapshot.narrator.side === 'left' ? t('narrator.left') : t('narrator.right') }}
        </p>

        <div class="hold">
          <span v-if="snapshot.status === 'holding' || snapshot.narrator.holdRemaining > 0">
            {{ t('narrator.hold') }} · {{ snapshot.narrator.holdRemaining }}s
          </span>
        </div>

        <p class="up-next">{{ upNextLabel }}</p>
        <p v-if="snapshot.status === 'transitioning' || snapshot.status === 'awaiting'" class="caption">
          {{ snapshot.transitionCue }}
        </p>
        <p v-else class="caption">{{ currentCaption }}</p>

        <div class="controls">
          <ion-button fill="clear" :aria-label="t('sequences.prevPose')" @click="engine?.previousPose()">
            <ion-icon :icon="playSkipBackOutline" />
          </ion-button>
          <ion-button class="play" :aria-label="isPlaying ? t('narrator.pause') : t('narrator.play')" @click="togglePlay">
            <ion-icon :icon="isPlaying ? pauseOutline : playOutline" />
          </ion-button>
          <ion-button fill="clear" :aria-label="t('sequences.nextPose')" @click="engine?.nextPose()">
            <ion-icon :icon="playSkipForwardOutline" />
          </ion-button>
          <ion-button fill="clear" :aria-label="t('sequences.replayPose')" @click="engine?.replayPose()">
            <ion-icon :icon="refreshOutline" />
          </ion-button>
        </div>

        <div class="speed-row">
          <span>{{ t('narrator.speed') }}</span>
          <ion-segment :value="String(snapshot.narrator.speed)" @ionChange="onSpeed">
            <ion-segment-button value="0.75"><ion-label>0.75x</ion-label></ion-segment-button>
            <ion-segment-button value="1"><ion-label>1x</ion-label></ion-segment-button>
            <ion-segment-button value="1.25"><ion-label>1.25x</ion-label></ion-segment-button>
          </ion-segment>
        </div>

        <ion-item>
          <ion-label>{{ t('sequences.autoAdvance') }}</ion-label>
          <ion-toggle
            :checked="snapshot.autoAdvance"
            :aria-label="t('sequences.autoAdvance')"
            @ionChange="onAutoAdvance"
          />
        </ion-item>

        <ion-item>
          <ion-label>{{ t('narrator.voiceVolume') }}</ion-label>
          <ion-range
            :min="0"
            :max="1"
            :step="0.05"
            :value="snapshot.narrator.voiceVolume"
            :aria-label="t('narrator.voiceVolume')"
            @ionInput="onVoice"
          />
        </ion-item>
        <ion-item>
          <ion-label>{{ t('narrator.musicVolume') }}</ion-label>
          <ion-range
            :min="0"
            :max="1"
            :step="0.05"
            :value="snapshot.narrator.musicVolume"
            :aria-label="t('narrator.musicVolume')"
            @ionInput="onMusicVolume"
          />
        </ion-item>

        <ion-select
          :label="t('narrator.musicTrack')"
          label-placement="stacked"
          interface="popover"
          :value="snapshot.narrator.musicTrackId ?? ''"
          :disabled="!musicTracks.length"
          @ionChange="onTrack"
        >
          <ion-select-option value="">{{ t('narrator.noMusic') }}</ion-select-option>
          <ion-select-option v-for="track in musicTracks" :key="track.id" :value="track.id">
            {{ track.title }}
          </ion-select-option>
        </ion-select>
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
  IonIcon,
  IonSegment,
  IonSegmentButton,
  IonLabel,
  IonRange,
  IonItem,
  IonSelect,
  IonSelectOption,
  IonProgressBar,
  IonToggle,
  onIonViewWillLeave,
} from '@ionic/vue';
import {
  playOutline,
  pauseOutline,
  playSkipBackOutline,
  playSkipForwardOutline,
  refreshOutline,
} from 'ionicons/icons';
import { ImpactStyle, NotificationType } from '@capacitor/haptics';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { App } from '@capacitor/app';
import { getPoseById, getPoseImage } from '@/data/poses';
import { getSequenceById, resolveSequenceSteps } from '@/data/sequences';
import { currentLocale, poseContent, poseName, sequenceTitle, sequenceTransitionCue } from '@/i18n';
import { SequenceEngine } from '@/audio/sequenceEngine';
import { createSequenceSnapshot, formatPracticeClock, isSequenceActive, sequenceProgressValue, type SequencePlayerSnapshot } from '@/audio/sequenceState';
import { buildNarratorSteps, type PlaybackSpeed } from '@/audio/narratorState';
import type { MusicTrack } from '@/audio/audioEngine';
import { hapticImpact, hapticNotification } from '@/services/haptics';
import { saveSequenceProgress } from '@/services/progress';

const route = useRoute();
const router = useRouter();
const { t, locale } = useI18n();

const sequenceId = computed(() => String(route.params.id ?? ''));
const sequence = computed(() => getSequenceById(sequenceId.value));
const resolvedSteps = computed(() => (sequence.value ? resolveSequenceSteps(sequence.value) : []));
const snapshot = ref<SequencePlayerSnapshot>(createSequenceSnapshot(0));
const musicTracks = ref<MusicTrack[]>([]);
const engine = ref<SequenceEngine | null>(null);
const savedCompletion = ref(false);
let appListener: { remove: () => Promise<void> } | null = null;

const currentStep = computed(() => resolvedSteps.value[snapshot.value.poseIndex]);
const pose = computed(() => getPoseById(currentStep.value?.poseId));
const content = computed(() => {
  locale.value;
  return pose.value ? poseContent(pose.value.id) : undefined;
});
const image = computed(() => (pose.value ? getPoseImage(pose.value) : ''));
const sequenceTitleText = computed(() => sequenceTitle(sequenceId.value));
const completed = computed(() => snapshot.value.status === 'completed');
const isPlaying = computed(() => isSequenceActive(snapshot.value.status));
const progressValue = computed(() => sequenceProgressValue(snapshot.value.poseIndex, snapshot.value.poseCount));
const currentCaption = computed(() => {
  const steps = content.value ? buildNarratorSteps(content.value.narrator) : [];
  return steps[snapshot.value.narrator.stepIndex]?.text ?? snapshot.value.transitionCue;
});
const upNextLabel = computed(() => {
  const next = resolvedSteps.value[snapshot.value.poseIndex + 1];
  if (!next) return t('sequences.lastPose');
  return t('sequences.upNext', { name: poseName(next.poseId) });
});
const practiceClock = computed(() => {
  const clock = formatPracticeClock(snapshot.value.elapsedSeconds);
  return t('sequences.minutesSeconds', clock);
});

const setupEngine = async () => {
  engine.value?.dispose();
  savedCompletion.value = false;
  if (!sequence.value) {
    await router.replace('/practice');
    return;
  }
  const nextEngine = new SequenceEngine({
    locale: currentLocale(),
    sequence: sequence.value,
    getSteps: (poseId) => {
      const poseCopy = poseContent(poseId);
      return poseCopy ? buildNarratorSteps(poseCopy.narrator) : [];
    },
    getTransitionCue: (stepIndex) => sequenceTransitionCue(sequence.value!.id, stepIndex),
    onChange: (state) => {
      snapshot.value = state;
    },
    onPoseChange: () => {
      void hapticImpact(ImpactStyle.Light);
    },
    onComplete: async (state) => {
      await hapticNotification(NotificationType.Success);
      if (savedCompletion.value || !sequence.value) return;
      savedCompletion.value = true;
      await saveSequenceProgress({
        sequenceId: sequence.value.id,
        durationSeconds: Math.max(1, state.elapsedSeconds),
        posesCompleted: state.poseCount,
      });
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
  engine.value?.setSpeed(Number(event.detail.value) as PlaybackSpeed);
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

const onAutoAdvance = (event: CustomEvent) => {
  engine.value?.setAutoAdvance(Boolean(event.detail.checked));
};

const practiceAgain = async () => {
  await setupEngine();
  await engine.value?.play();
};

onMounted(async () => {
  await setupEngine();
  appListener = await App.addListener('appStateChange', ({ isActive }) => {
    if (!isActive) engine.value?.pause();
  });
});

watch([sequenceId, locale], async () => {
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
.player,
.summary {
  max-width: 560px;
  margin: 0 auto 32px;
  padding-bottom: 24px;
}

.progress-label,
.sanskrit,
.mode,
.side,
.up-next {
  text-align: center;
  color: var(--yogalate-muted);
}

.illustration {
  width: 100%;
  max-height: 96px;
  object-fit: contain;
  background: var(--yogalate-surface);
  border-radius: 20px;
}

h2 {
  margin: 8px 0 2px;
  color: var(--ion-color-primary);
  text-align: center;
}

.side {
  min-height: 18px;
  margin: 2px 0;
}

.hold {
  min-height: 32px;
  margin: 2px 0;
  text-align: center;
  font-size: 24px;
  line-height: 32px;
  font-weight: 700;
  color: var(--ion-color-primary);
}

.caption {
  text-align: center;
  color: var(--ion-text-color);
  font-size: 15px;
  line-height: 1.35;
  min-height: 42px;
  margin: 4px 0;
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
  width: 56px;
  height: 56px;
}

.speed-row {
  margin: 8px 0;
}

.player ion-item {
  --min-height: 40px;
}

.summary {
  text-align: center;
  padding-top: 24px;
}

.stats {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
  margin: 20px 0;
}

.stats div {
  background: var(--yogalate-surface);
  border-radius: 16px;
  padding: 16px 8px;
}

.stats strong {
  display: block;
  font-size: 22px;
  color: var(--ion-color-primary);
}

.stats span {
  color: var(--yogalate-muted);
  font-size: 13px;
}

.primary-button {
  --background: var(--ion-color-primary);
  margin-top: 8px;
}

.secondary-button {
  --border-color: var(--ion-color-primary);
  --color: var(--ion-color-primary);
  margin-top: 8px;
}

.missing {
  text-align: center;
  padding: 48px 16px;
}
</style>
