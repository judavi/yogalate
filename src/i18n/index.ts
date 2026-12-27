import { createI18n } from 'vue-i18n';
import { Preferences } from '@capacitor/preferences';
import uiEn from '@/locales/ui/en.json';
import uiEs from '@/locales/ui/es.json';
import type { PoseContentMap } from '@/types/pose';
import type { SequenceContent, SequenceContentMap } from '@/types/sequence';

export const SUPPORTED_LOCALES = ['en', 'es'] as const;
export type AppLocale = (typeof SUPPORTED_LOCALES)[number];

const LOCALE_KEY = 'yogalate.locale';
const NAME_MODE_KEY = 'yogalate.nameMode';

export type NameMode = 'sanskrit' | 'localized';

const poseMessages: Partial<Record<AppLocale, PoseContentMap>> = {};
const sequenceMessages: Partial<Record<AppLocale, SequenceContentMap>> = {};

export const i18n = createI18n({
  legacy: false,
  locale: 'en',
  fallbackLocale: 'en',
  missingWarn: false,
  fallbackWarn: false,
  messages: {
    en: uiEn,
    es: uiEs,
  },
});

export function isAppLocale(value: string | null | undefined): value is AppLocale {
  return value === 'en' || value === 'es';
}

export function detectDeviceLocale(): AppLocale {
  const language = (navigator.language || 'en').toLowerCase();
  return language.startsWith('es') ? 'es' : 'en';
}

export async function loadPoseMessages(locale: AppLocale): Promise<PoseContentMap> {
  if (poseMessages[locale]) return poseMessages[locale] as PoseContentMap;
  const loaded = locale === 'es'
    ? await import('@/locales/poses/es.json')
    : await import('@/locales/poses/en.json');
  poseMessages[locale] = loaded.default as PoseContentMap;
  return poseMessages[locale] as PoseContentMap;
}

export function getPoseMessages(locale: AppLocale = currentLocale()): PoseContentMap {
  return poseMessages[locale] ?? poseMessages.en ?? {};
}

export async function loadSequenceMessages(locale: AppLocale): Promise<SequenceContentMap> {
  if (sequenceMessages[locale]) return sequenceMessages[locale] as SequenceContentMap;
  const loaded = locale === 'es'
    ? await import('@/locales/sequences/es.json')
    : await import('@/locales/sequences/en.json');
  sequenceMessages[locale] = loaded.default as SequenceContentMap;
  return sequenceMessages[locale] as SequenceContentMap;
}

export function getSequenceMessages(locale: AppLocale = currentLocale()): SequenceContentMap {
  return sequenceMessages[locale] ?? sequenceMessages.en ?? {};
}

export function currentLocale(): AppLocale {
  const locale = i18n.global.locale.value;
  return isAppLocale(locale) ? locale : 'en';
}

export function applyDocumentLang(locale: AppLocale): void {
  document.documentElement.lang = locale;
}

export async function setLocale(locale: AppLocale): Promise<void> {
  await loadPoseMessages('en');
  await loadPoseMessages(locale);
  await loadSequenceMessages('en');
  await loadSequenceMessages(locale);
  i18n.global.locale.value = locale;
  applyDocumentLang(locale);
  await Preferences.set({ key: LOCALE_KEY, value: locale });
}

export async function initI18n(): Promise<AppLocale> {
  const saved = await Preferences.get({ key: LOCALE_KEY });
  const locale = isAppLocale(saved.value) ? saved.value : detectDeviceLocale();
  await setLocale(locale);
  return locale;
}

export async function loadNameMode(): Promise<NameMode> {
  const saved = await Preferences.get({ key: NAME_MODE_KEY });
  return saved.value === 'localized' ? 'localized' : 'sanskrit';
}

export async function saveNameMode(mode: NameMode): Promise<void> {
  await Preferences.set({ key: NAME_MODE_KEY, value: mode });
}

export function poseContent(poseId: string, locale: AppLocale = currentLocale()) {
  const localized = getPoseMessages(locale)[poseId];
  const fallback = getPoseMessages('en')[poseId];
  return localized ?? fallback;
}

export function poseName(poseId: string, locale: AppLocale = currentLocale()): string {
  return poseContent(poseId, locale)?.name ?? poseId;
}

export function sequenceContent(sequenceId: string, locale: AppLocale = currentLocale()): SequenceContent | undefined {
  const localized = getSequenceMessages(locale)[sequenceId];
  const fallback = getSequenceMessages('en')[sequenceId];
  return localized ?? fallback;
}

export function sequenceTitle(sequenceId: string, locale: AppLocale = currentLocale()): string {
  return sequenceContent(sequenceId, locale)?.title ?? sequenceId;
}

export function sequenceTransitionCue(
  sequenceId: string,
  stepIndex: number,
  locale: AppLocale = currentLocale(),
): string {
  return sequenceContent(sequenceId, locale)?.steps[stepIndex]?.transitionCue ?? '';
}
