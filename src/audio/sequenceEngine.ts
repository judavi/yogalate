import { AudioEngine, type MusicTrack, type SpeechAdapter } from '@/audio/audioEngine';
import {
  createSequenceSnapshot,
  isSequenceActive,
  nextPoseIndex,
  previousPoseIndex,
  withNarrator,
  type SequencePlayerSnapshot,
} from '@/audio/sequenceState';
import type { PlaybackSpeed } from '@/audio/narratorState';
import { resolveSequenceSteps } from '@/data/sequences';
import type { AppLocale } from '@/i18n';
import type { NarratorStep } from '@/types/pose';
import type { ResolvedSequenceStep, YogaSequence } from '@/types/sequence';

export interface SequenceEngineOptions {
  locale: AppLocale;
  sequence: YogaSequence;
  getSteps: (poseId: string) => NarratorStep[];
  getTransitionCue: (stepIndex: number) => string;
  fetchJson?: (url: string) => Promise<unknown>;
  createAudio?: (src: string) => HTMLAudioElement;
  speech?: SpeechAdapter;
  onChange?: (snapshot: SequencePlayerSnapshot) => void;
  onPoseChange?: (poseIndex: number) => void;
  onComplete?: (snapshot: SequencePlayerSnapshot) => void;
}

export class SequenceEngine {
  private snapshot: SequencePlayerSnapshot;
  private engine: AudioEngine | null = null;
  private steps: ResolvedSequenceStep[] = [];
  private disposed = false;
  private runId = 0;
  private elapsedTimer: number | null = null;
  private startedAt = 0;
  private accumulatedMs = 0;

  constructor(private readonly options: SequenceEngineOptions) {
    this.steps = resolveSequenceSteps(options.sequence);
    this.snapshot = createSequenceSnapshot(this.steps.length);
  }

  getState(): SequencePlayerSnapshot {
    return {
      ...this.snapshot,
      narrator: { ...this.snapshot.narrator },
    };
  }

  getMusicTracks(): MusicTrack[] {
    return this.engine?.getMusicTracks() ?? [];
  }

  getResolvedSteps(): ResolvedSequenceStep[] {
    return [...this.steps];
  }

  async init(): Promise<void> {
    const first = this.steps[0];
    if (!first) return;
    this.engine = new AudioEngine({
      locale: this.options.locale,
      poseId: first.poseId,
      steps: this.options.getSteps(first.poseId),
      holdSeconds: first.holdSeconds,
      sides: first.sides,
      fetchJson: this.options.fetchJson,
      createAudio: this.options.createAudio,
      speech: this.options.speech,
      keepMusicOnComplete: true,
      onChange: (narrator) => {
        this.snapshot = withNarrator(this.snapshot, narrator);
        this.emit();
      },
      onComplete: () => {
        void this.handlePoseComplete();
      },
    });
    await this.engine.init();
    this.snapshot.narrator = this.engine.getState();
    this.snapshot.transitionCue = this.options.getTransitionCue(0);
    this.emit();
  }

  async play(): Promise<void> {
    if (this.disposed || !this.engine) return;
    if (this.snapshot.status === 'completed') return;
    if (this.snapshot.status === 'paused') {
      await this.resume();
      return;
    }
    if (this.snapshot.status === 'awaiting') {
      await this.startCurrentPose(true);
      return;
    }
    await this.startCurrentPose(true);
  }

  pause(): void {
    if (!isSequenceActive(this.snapshot.status)) return;
    this.engine?.pause();
    this.snapshot.status = 'paused';
    this.stopElapsedTimer();
    this.emit();
  }

  async resume(): Promise<void> {
    if (!this.engine || this.snapshot.status !== 'paused') return;
    this.startElapsedTimer();
    if (this.snapshot.narrator.status === 'paused') {
      await this.engine.play();
      return;
    }
    this.snapshot.status = 'playing';
    this.emit();
    await this.engine.play();
  }

  async nextPose(): Promise<void> {
    if (this.disposed || this.snapshot.status === 'completed') return;
    if (this.snapshot.status === 'awaiting') {
      await this.startCurrentPose(true);
      return;
    }
    const next = nextPoseIndex(this.snapshot.poseIndex, this.steps.length);
    if (next === 'complete') {
      await this.completeSequence();
      return;
    }
    this.snapshot.poseIndex = next;
    this.options.onPoseChange?.(next);
    await this.startCurrentPose(true);
  }

  async previousPose(): Promise<void> {
    if (this.disposed || this.snapshot.status === 'completed') return;
    this.snapshot.poseIndex = previousPoseIndex(this.snapshot.poseIndex);
    this.options.onPoseChange?.(this.snapshot.poseIndex);
    await this.startCurrentPose(true);
  }

  async replayPose(): Promise<void> {
    if (this.disposed || this.snapshot.status === 'completed') return;
    await this.startCurrentPose(true);
  }

  setAutoAdvance(enabled: boolean): void {
    this.snapshot.autoAdvance = enabled;
    this.emit();
  }

  setSpeed(speed: PlaybackSpeed): void {
    this.engine?.setSpeed(speed);
  }

  setVoiceVolume(volume: number): void {
    this.engine?.setVoiceVolume(volume);
  }

  setMusicVolume(volume: number): void {
    this.engine?.setMusicVolume(volume);
  }

  async setMusicTrack(trackId: string | null): Promise<void> {
    await this.engine?.setMusicTrack(trackId);
  }

  dispose(): void {
    this.disposed = true;
    this.runId += 1;
    this.stopElapsedTimer();
    this.engine?.dispose();
    this.engine = null;
  }

  private emit(): void {
    this.options.onChange?.(this.getState());
  }

  private currentStep(): ResolvedSequenceStep | undefined {
    return this.steps[this.snapshot.poseIndex];
  }

  private async startCurrentPose(speakTransition: boolean): Promise<void> {
    const step = this.currentStep();
    if (!this.engine || !step) return;
    const runId = ++this.runId;
    this.startElapsedTimer();
    await this.engine.loadPose({
      poseId: step.poseId,
      steps: this.options.getSteps(step.poseId),
      holdSeconds: step.holdSeconds,
      sides: step.sides,
    });
    if (this.disposed || runId !== this.runId) return;

    const cue = this.options.getTransitionCue(this.snapshot.poseIndex);
    this.snapshot.transitionCue = cue;
    if (speakTransition && cue) {
      this.snapshot.status = 'transitioning';
      this.emit();
      await this.engine.speakCue(cue);
      if (this.disposed || runId !== this.runId) return;
      if (this.getState().status === 'paused') return;
    }

    this.snapshot.status = 'playing';
    this.emit();
    await this.engine.play();
  }

  private async handlePoseComplete(): Promise<void> {
    if (this.disposed || this.snapshot.status === 'paused' || this.snapshot.status === 'completed') return;
    const runId = this.runId;
    const next = nextPoseIndex(this.snapshot.poseIndex, this.steps.length);
    this.options.onPoseChange?.(this.snapshot.poseIndex);
    if (next === 'complete') {
      await this.completeSequence();
      return;
    }
    if (!this.snapshot.autoAdvance) {
      this.snapshot.status = 'awaiting';
      this.snapshot.poseIndex = next;
      this.snapshot.transitionCue = this.options.getTransitionCue(next);
      this.stopElapsedTimer();
      this.emit();
      return;
    }
    this.snapshot.poseIndex = next;
    this.emit();
    if (runId !== this.runId) return;
    await this.startCurrentPose(true);
  }

  private async completeSequence(): Promise<void> {
    this.runId += 1;
    this.engine?.pause();
    this.stopElapsedTimer();
    this.snapshot.status = 'completed';
    this.snapshot.transitionCue = '';
    this.emit();
    this.options.onComplete?.(this.getState());
  }

  private startElapsedTimer(): void {
    if (this.elapsedTimer !== null) return;
    this.startedAt = Date.now();
    this.elapsedTimer = window.setInterval(() => {
      const live = this.accumulatedMs + (Date.now() - this.startedAt);
      this.snapshot.elapsedSeconds = Math.floor(live / 1000);
      this.emit();
    }, 500);
  }

  private stopElapsedTimer(): void {
    if (this.elapsedTimer === null) return;
    this.accumulatedMs += Date.now() - this.startedAt;
    this.snapshot.elapsedSeconds = Math.floor(this.accumulatedMs / 1000);
    window.clearInterval(this.elapsedTimer);
    this.elapsedTimer = null;
  }
}
