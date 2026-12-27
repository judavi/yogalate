<template>
  <ion-page>
    <ion-header class="ion-no-border">
      <ion-toolbar>
        <ion-buttons slot="start">
          <ion-back-button default-href="/practice" :text="t('common.back')" />
        </ion-buttons>
        <ion-title>{{ t('quiz.title') }}</ion-title>
        <div v-if="started" class="progress-counter" slot="end">
          {{ t('quiz.progress', { current: currentIndex + 1, total: session.length }) }}
        </div>
      </ion-toolbar>
      <ion-progress-bar v-if="started" :value="progressValue" />
    </ion-header>

    <ion-content class="ion-padding">
      <div v-if="!started" class="setup-card">
        <h2>{{ t('quiz.chooseLength') }}</h2>
        <ion-radio-group v-model="sessionLength">
          <ion-item>
            <ion-radio value="5">{{ t('quiz.length5') }}</ion-radio>
          </ion-item>
          <ion-item>
            <ion-radio value="10">{{ t('quiz.length10') }}</ion-radio>
          </ion-item>
          <ion-item>
            <ion-radio value="20">{{ t('quiz.length20') }}</ion-radio>
          </ion-item>
          <ion-item>
            <ion-radio value="all">{{ t('quiz.lengthAll') }}</ion-radio>
          </ion-item>
        </ion-radio-group>
        <ion-button expand="block" class="primary-button" @click="startSession">
          {{ t('quiz.start') }}
        </ion-button>
      </div>

      <div v-else class="content-container">
        <div class="study-card" v-if="currentPose">
          <img :src="currentImage" :alt="currentPose.sanskrit_name" class="pose-illustration" />
          <h2 class="sanskrit-name">{{ currentPose.sanskrit_name }}</h2>

          <div class="answer-options">
            <ion-button
              v-for="option in options"
              :key="option.id"
              expand="block"
              fill="outline"
              :class="optionClass(option.id)"
              :disabled="answered"
              @click="checkAnswer(option.id)"
            >
              {{ option.label }}
            </ion-button>
          </div>

          <ion-button
            v-if="answered"
            expand="block"
            class="primary-button next-button"
            @click="goNext"
          >
            {{ t('quiz.next') }}
          </ion-button>
        </div>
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
  IonProgressBar,
  IonRadioGroup,
  IonRadio,
  IonItem,
} from '@ionic/vue';
import { computed, ref, watch } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { NotificationType } from '@capacitor/haptics';
import confetti from 'canvas-confetti';
import { poses, getPoseImage } from '@/data/poses';
import { poseName } from '@/i18n';
import {
  buildOptions,
  buildSession,
  recordAnswer,
  summarizeQuiz,
  type QuizAnswer,
  type QuizOption,
  type SessionLength,
} from '@/quiz/scoring';
import { setLastQuizResult } from '@/quiz/session';
import { saveQuizProgress } from '@/services/progress';
import { hapticNotification } from '@/services/haptics';
import type { Pose } from '@/types/pose';

const router = useRouter();
const route = useRoute();
const { t, locale } = useI18n();

const sessionLength = ref<SessionLength | '5' | '10' | '20'>('10');
const started = ref(false);
const session = ref<Pose[]>([]);
const currentIndex = ref(0);
const options = ref<QuizOption[]>([]);
const answers = ref<QuizAnswer[]>([]);
const selectedId = ref('');
const answered = ref(false);

const currentPose = computed(() => session.value[currentIndex.value] ?? null);
const currentImage = computed(() => (currentPose.value ? getPoseImage(currentPose.value) : ''));
const progressValue = computed(() => (
  session.value.length ? (currentIndex.value + (answered.value ? 1 : 0)) / session.value.length : 0
));

const labels = computed(() => {
  locale.value;
  return Object.fromEntries(poses.map((pose) => [pose.id, poseName(pose.id)]));
});

const normalizedLength = (): SessionLength => {
  if (sessionLength.value === 'all') return 'all';
  return Number(sessionLength.value) as 5 | 10 | 20;
};

const refreshOptions = () => {
  if (!currentPose.value) {
    options.value = [];
    return;
  }
  options.value = buildOptions(currentPose.value, poses, labels.value);
};

const startSession = () => {
  session.value = buildSession(poses, normalizedLength());
  currentIndex.value = 0;
  answers.value = [];
  selectedId.value = '';
  answered.value = false;
  started.value = true;
  refreshOptions();
};

const optionClass = (optionId: string) => {
  if (!answered.value || !currentPose.value) return '';
  if (optionId === currentPose.value.id) return 'correct-answer';
  if (optionId === selectedId.value) return 'wrong-answer';
  return '';
};

const checkAnswer = async (optionId: string) => {
  if (!currentPose.value || answered.value) return;
  selectedId.value = optionId;
  answered.value = true;
  answers.value = recordAnswer(answers.value, currentPose.value.id, optionId);
  const correct = optionId === currentPose.value.id;
  await hapticNotification(correct ? NotificationType.Success : NotificationType.Error);
  if (correct) {
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#2B8A8A', '#247777', '#1B5555'],
    });
  }
};

const goNext = async () => {
  if (currentIndex.value < session.value.length - 1) {
    currentIndex.value += 1;
    selectedId.value = '';
    answered.value = false;
    refreshOptions();
    return;
  }
  const summary = summarizeQuiz(answers.value);
  setLastQuizResult(summary);
  await saveQuizProgress(summary);
  await router.push('/score');
};

watch(
  () => route.query.reset,
  () => {
    started.value = false;
    sessionLength.value = '10';
  },
);
</script>

<style scoped>
.progress-counter {
  margin-right: 16px;
  color: var(--ion-color-primary);
  font-weight: 600;
}

.setup-card,
.study-card {
  background: var(--ion-card-background);
  border-radius: 16px;
  padding: 24px;
  width: 100%;
  max-width: 440px;
  margin: 0 auto;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.setup-card h2 {
  margin-top: 0;
  color: var(--ion-color-primary);
}

.content-container {
  display: flex;
  justify-content: center;
  padding: 12px 0 24px;
}

.study-card {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.pose-illustration {
  width: 100%;
  max-width: 240px;
  aspect-ratio: 1;
  object-fit: contain;
  background: var(--yogalate-illustration-surface);
  border-radius: 16px;
}

.sanskrit-name {
  text-align: center;
  margin: 16px 0;
  font-size: 24px;
  font-weight: 600;
  color: var(--ion-color-primary);
}

.answer-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}

.correct-answer {
  --background: #dcfce7 !important;
  --border-color: #16a34a !important;
  --color: #166534 !important;
}

.wrong-answer {
  --background: #fee2e2 !important;
  --border-color: #ef4444 !important;
  --color: #ef4444 !important;
}

.primary-button {
  margin-top: 16px;
  --background: var(--ion-color-primary);
  height: 48px;
}

.next-button {
  width: 100%;
}

ion-button {
  --border-color: var(--ion-color-primary);
  --color: var(--ion-color-primary);
  height: 48px;
}
</style>
