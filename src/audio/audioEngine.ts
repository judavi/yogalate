import type { AppLocale } from '@/i18n';
import {
  createNarratorSnapshot,
  duckedMusicVolume,
  nextSide,
  nextStepIndex,
  previousStepIndex,
  shouldHoldAfterStep,
  stepIdAt,
  type NarratorSnapshot,
  type PlaybackSpeed,
} from './narratorState';
import type { NarratorStep } from '@/types/pose';

export interface NarratorClipCue {
  id: string;
  start: number;
  end: number;
}

export interface NarratorClipEntry {
  file: string;
  cues: NarratorClipCue[];
}

export interface NarratorManifest {
  poses: Record<string, NarratorClipEntry>;
}

export interface MusicTrack {
  id: string;
  title: string;
  file: string;
}

export interface MusicManifest {
  tracks: MusicTrack[];
}

export interface SpeechAdapter {
  speak(text: string, options: { lang: string; rate: number; volume: number; onend: () => void }): void;
  cancel(): void;
  pause(): void;
  resume(): void;
}

export interface AudioEnginePoseConfig {
  poseId: string;
  steps: NarratorStep[];
  holdSeconds: number;
  sides: boolean;
}

export interface AudioEngineOptions extends AudioEnginePoseConfig {
  locale: AppLocale;
  fetchJson?: (url: string) => Promise<unknown>;
  createAudio?: (src: string) => HTMLAudioElement;
  speech?: SpeechAdapter;
  onChange?: (snapshot: NarratorSnapshot) => void;
  onComplete?: () => void;
  keepMusicOnComplete?: boolean;
}

const defaultFetchJson = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) return null;
  return response.json();
};

const defaultCreateAudio = (src: string) => new Audio(src);

export function createWebSpeechAdapter(): SpeechAdapter {
  return {
    speak(text, options) {
      if (typeof window === 'undefined' || !window.speechSynthesis) {
        options.onend();
        return;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = options.lang;
      utterance.rate = options.rate;
      utterance.volume = options.volume;
      utterance.onend = options.onend;
      utterance.onerror = options.onend;
      window.speechSynthesis.speak(utterance);
    },
    cancel() {
      window.speechSynthesis?.cancel();
    },
    pause() {
      window.speechSynthesis?.pause();
    },
    resume() {
      window.speechSynthesis?.resume();
    },
  };
}

function isNarratorManifest(value: unknown): value is NarratorManifest {
  return Boolean(value && typeof value === 'object' && 'poses' in (value as NarratorManifest));
}

function isMusicManifest(value: unknown): value is MusicManifest {
  return Boolean(value && typeof value === 'object' && Array.isArray((value as MusicManifest).tracks));
}

export class AudioEngine {
  private snapshot: NarratorSnapshot = createNarratorSnapshot();
  private narratorAudio: HTMLAudioElement | null = null;
  private musicAudio: HTMLAudioElement | null = null;
  private clip: NarratorClipEntry | null = null;
  private narratorManifest: NarratorManifest | null = null;
  private musicTracks: MusicTrack[] = [];
  private holdTimer: number | null = null;
  private fadeTimer: number | null = null;
  private speaking = false;
  private disposed = false;
  private cueWaiters: Array<() => void> = [];
  private speech: SpeechAdapter;
  private poseId: string;
  private steps: NarratorStep[];
  private holdSeconds: number;
  private sides: boolean;
  private visibilityHandler = () => {
    if (document.hidden) this.pause();
  };

  constructor(private readonly options: AudioEngineOptions) {
    this.speech = options.speech ?? createWebSpeechAdapter();
    this.poseId = options.poseId;
    this.steps = options.steps;
    this.holdSeconds = options.holdSeconds;
    this.sides = options.sides;
    this.snapshot = createNarratorSnapshot({
      side: options.sides ? 'left' : null,
    });
  }

  getState(): NarratorSnapshot {
    return { ...this.snapshot };
  }

  getMusicTracks(): MusicTrack[] {
    return [...this.musicTracks];
  }

  async init(): Promise<void> {
    const fetchJson = this.options.fetchJson ?? defaultFetchJson;
    const narratorManifest = await fetchJson(`/audio/${this.options.locale}/manifest.json`);
    const musicManifest = await fetchJson('/audio/music/manifest.json');

    if (isNarratorManifest(narratorManifest)) {
      this.narratorManifest = narratorManifest;
      this.clip = narratorManifest.poses[this.poseId] ?? null;
    }
    if (isMusicManifest(musicManifest)) {
      this.musicTracks = musicManifest.tracks;
    }

    this.snapshot.usingSpeechFallback = !this.clip;
    this.emit();

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', this.visibilityHandler);
    }
  }

  async play(): Promise<void> {
    if (this.disposed) return;
    if (this.snapshot.status === 'paused') {
      await this.resume();
      return;
    }
    this.snapshot.status = 'playing';
    this.emit();
    await this.startMusicIfNeeded();
    await this.playCurrentStep();
  }

  pause(): void {
    if (this.snapshot.status !== 'playing' && this.snapshot.status !== 'holding') return;
    this.snapshot.status = 'paused';
    this.narratorAudio?.pause();
    this.musicAudio?.pause();
    this.speech.pause();
    this.clearHoldTimer();
    this.speaking = false;
    this.applyMusicVolume(false);
    this.emit();
  }

  async loadPose(config: AudioEnginePoseConfig): Promise<void> {
    this.stopCue();
    this.poseId = config.poseId;
    this.steps = config.steps;
    this.holdSeconds = config.holdSeconds;
    this.sides = config.sides;
    this.clip = this.narratorManifest?.poses[config.poseId] ?? null;
    if (this.narratorAudio) {
      this.narratorAudio.pause();
      this.narratorAudio = null;
    }
    const preserved = {
      speed: this.snapshot.speed,
      voiceVolume: this.snapshot.voiceVolume,
      musicVolume: this.snapshot.musicVolume,
      musicTrackId: this.snapshot.musicTrackId,
    };
    this.snapshot = createNarratorSnapshot({
      ...preserved,
      side: config.sides ? 'left' : null,
      usingSpeechFallback: !this.clip,
    });
    this.emit();
  }

  async speakCue(text: string): Promise<void> {
    if (this.disposed || !text) return;
    this.stopCue();
    this.snapshot.status = 'playing';
    this.emit();
    await this.startMusicIfNeeded();
    await new Promise<void>((resolve) => {
      this.cueWaiters.push(resolve);
      this.setSpeaking(true);
      this.speech.speak(text, {
        lang: this.options.locale === 'es' ? 'es-ES' : 'en-US',
        rate: this.snapshot.speed,
        volume: this.snapshot.voiceVolume,
        onend: () => {
          this.setSpeaking(false);
          this.resolveCueWaiters();
        },
      });
    });
  }

  async resume(): Promise<void> {
    this.snapshot.status = this.snapshot.holdRemaining > 0 ? 'holding' : 'playing';
    this.emit();
    await this.musicAudio?.play().catch(() => undefined);
    if (this.snapshot.status === 'holding') {
      this.startHoldCountdown();
      return;
    }
    if (this.clip && this.narratorAudio) {
      await this.narratorAudio.play().catch(() => undefined);
      this.setSpeaking(true);
      return;
    }
    this.speech.resume();
    await this.playCurrentStep();
  }

  async next(): Promise<void> {
    this.stopCue();
    const next = nextStepIndex(this.snapshot.stepIndex, this.steps.length);
    if (next === 'complete') {
      await this.finishOrSwitchSide();
      return;
    }
    this.snapshot.stepIndex = next;
    this.snapshot.holdRemaining = 0;
    if (this.snapshot.status === 'paused') {
      this.emit();
      return;
    }
    this.snapshot.status = 'playing';
    await this.playCurrentStep();
  }

  async previous(): Promise<void> {
    this.stopCue();
    this.snapshot.stepIndex = previousStepIndex(this.snapshot.stepIndex);
    this.snapshot.holdRemaining = 0;
    if (this.snapshot.status === 'paused' || this.snapshot.status === 'idle') {
      this.emit();
      return;
    }
    this.snapshot.status = 'playing';
    await this.playCurrentStep();
  }

  async repeat(): Promise<void> {
    this.stopCue();
    this.snapshot.holdRemaining = 0;
    if (this.snapshot.status === 'paused' || this.snapshot.status === 'idle') {
      this.emit();
      return;
    }
    this.snapshot.status = 'playing';
    await this.playCurrentStep();
  }

  setSpeed(speed: PlaybackSpeed): void {
    this.snapshot.speed = speed;
    if (this.narratorAudio) this.narratorAudio.playbackRate = speed;
    this.emit();
  }

  setVoiceVolume(volume: number): void {
    this.snapshot.voiceVolume = volume;
    if (this.narratorAudio) this.narratorAudio.volume = volume;
    this.emit();
  }

  setMusicVolume(volume: number): void {
    this.snapshot.musicVolume = volume;
    this.applyMusicVolume(this.speaking);
    this.emit();
  }

  async setMusicTrack(trackId: string | null): Promise<void> {
    this.snapshot.musicTrackId = trackId;
    this.stopMusic();
    if (trackId && (this.snapshot.status === 'playing' || this.snapshot.status === 'holding')) {
      await this.startMusicIfNeeded();
    }
    this.emit();
  }

  dispose(): void {
    this.disposed = true;
    this.stopCue();
    this.stopMusic();
    this.clearHoldTimer();
    this.clearFadeTimer();
    this.resolveCueWaiters();
    if (typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', this.visibilityHandler);
    }
  }

  private emit(): void {
    this.options.onChange?.(this.getState());
  }

  private currentStep(): NarratorStep {
    return this.steps[this.snapshot.stepIndex];
  }

  private async playCurrentStep(): Promise<void> {
    const step = this.currentStep();
    this.emit();
    if (this.clip) {
      await this.playClipCue(step.id);
      return;
    }
    this.playSpeech(step.text);
  }

  private async playClipCue(stepId: string): Promise<void> {
    if (!this.clip) return;
    const createAudio = this.options.createAudio ?? defaultCreateAudio;
    if (!this.narratorAudio) {
      this.narratorAudio = createAudio(`/audio/${this.options.locale}/${this.clip.file}`);
      this.narratorAudio.preload = 'auto';
    }
    const cue = this.clip.cues.find((item) => item.id === stepId);
    this.narratorAudio.playbackRate = this.snapshot.speed;
    this.narratorAudio.volume = this.snapshot.voiceVolume;
    this.narratorAudio.ontimeupdate = () => {
      if (!cue || !this.narratorAudio) return;
      if (this.narratorAudio.currentTime >= cue.end) {
        this.narratorAudio.pause();
        void this.onCueEnded();
      } else {
        const active = this.clip?.cues.find(
          (item) => this.narratorAudio!.currentTime >= item.start && this.narratorAudio!.currentTime < item.end,
        );
        if (active) {
          const index = this.steps.findIndex((step) => step.id === active.id);
          if (index >= 0 && index !== this.snapshot.stepIndex) {
            this.snapshot.stepIndex = index;
            this.emit();
          }
        }
      }
    };
    this.narratorAudio.onended = () => {
      void this.onCueEnded();
    };
    if (cue) this.narratorAudio.currentTime = cue.start;
    this.setSpeaking(true);
    try {
      await this.narratorAudio.play();
    } catch {
      this.snapshot.usingSpeechFallback = true;
      this.playSpeech(this.currentStep().text);
    }
  }

  private playSpeech(text: string): void {
    this.setSpeaking(true);
    this.speech.speak(text, {
      lang: this.options.locale === 'es' ? 'es-ES' : 'en-US',
      rate: this.snapshot.speed,
      volume: this.snapshot.voiceVolume,
      onend: () => {
        void this.onCueEnded();
      },
    });
  }

  private async onCueEnded(): Promise<void> {
    if (this.snapshot.status === 'paused' || this.disposed) return;
    this.setSpeaking(false);
    const stepId = stepIdAt(this.snapshot.stepIndex);
    if (shouldHoldAfterStep(stepId)) {
      this.snapshot.status = 'holding';
      this.snapshot.holdRemaining = this.holdSeconds;
      this.emit();
      this.startHoldCountdown();
      return;
    }
    await this.next();
  }

  private startHoldCountdown(): void {
    this.clearHoldTimer();
    this.holdTimer = window.setInterval(() => {
      if (this.snapshot.status !== 'holding') return;
      this.snapshot.holdRemaining = Math.max(0, this.snapshot.holdRemaining - 1);
      this.emit();
      if (this.snapshot.holdRemaining === 0) {
        this.clearHoldTimer();
        this.snapshot.status = 'playing';
        void this.next();
      }
    }, 1000 / this.snapshot.speed);
  }

  private async finishOrSwitchSide(): Promise<void> {
    const side = nextSide(this.snapshot.side, this.sides);
    if (side !== 'done' && this.sides && this.snapshot.side === 'left') {
      this.snapshot.side = 'right';
      this.snapshot.stepIndex = 0;
      this.snapshot.status = 'playing';
      this.emit();
      await this.playCurrentStep();
      return;
    }
    this.snapshot.status = 'completed';
    this.snapshot.holdRemaining = 0;
    if (!this.options.keepMusicOnComplete) this.stopMusic();
    this.emit();
    this.options.onComplete?.();
  }

  private stopCue(): void {
    this.narratorAudio?.pause();
    this.speech.cancel();
    this.clearHoldTimer();
    this.setSpeaking(false);
    this.resolveCueWaiters();
  }

  private resolveCueWaiters(): void {
    const waiters = this.cueWaiters;
    this.cueWaiters = [];
    waiters.forEach((resolve) => resolve());
  }

  private async startMusicIfNeeded(): Promise<void> {
    const track = this.musicTracks.find((item) => item.id === this.snapshot.musicTrackId) ?? this.musicTracks[0];
    if (!track) return;
    if (!this.snapshot.musicTrackId) this.snapshot.musicTrackId = track.id;
    const createAudio = this.options.createAudio ?? defaultCreateAudio;
    if (!this.musicAudio) {
      this.musicAudio = createAudio(`/audio/music/${track.file}`);
      this.musicAudio.loop = true;
    }
    this.applyMusicVolume(this.speaking);
    await this.musicAudio.play().catch(() => undefined);
  }

  private stopMusic(): void {
    this.musicAudio?.pause();
    this.musicAudio = null;
  }

  private setSpeaking(speaking: boolean): void {
    this.speaking = speaking;
    this.applyMusicVolume(speaking);
  }

  private applyMusicVolume(speaking: boolean): void {
    if (!this.musicAudio) return;
    const target = duckedMusicVolume(this.snapshot.musicVolume, speaking);
    this.fadeMusicTo(target);
  }

  private fadeMusicTo(target: number): void {
    if (!this.musicAudio) return;
    this.clearFadeTimer();
    const start = this.musicAudio.volume;
    const started = Date.now();
    this.fadeTimer = window.setInterval(() => {
      if (!this.musicAudio) return;
      const progress = Math.min(1, (Date.now() - started) / 280);
      this.musicAudio.volume = start + (target - start) * progress;
      if (progress >= 1) this.clearFadeTimer();
    }, 40);
  }

  private clearHoldTimer(): void {
    if (this.holdTimer !== null) {
      window.clearInterval(this.holdTimer);
      this.holdTimer = null;
    }
  }

  private clearFadeTimer(): void {
    if (this.fadeTimer !== null) {
      window.clearInterval(this.fadeTimer);
      this.fadeTimer = null;
    }
  }
}
