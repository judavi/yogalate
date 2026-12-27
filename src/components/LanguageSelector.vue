<template>
  <ion-select
    class="language-select"
    :label="t('language.label')"
    label-placement="fixed"
    interface="popover"
    :value="locale"
    @ionChange="onChange"
  >
    <ion-select-option value="en">{{ t('language.en') }}</ion-select-option>
    <ion-select-option value="es">{{ t('language.es') }}</ion-select-option>
  </ion-select>
</template>

<script setup lang="ts">
import { IonSelect, IonSelectOption } from '@ionic/vue';
import { useI18n } from 'vue-i18n';
import { isAppLocale, setLocale } from '@/i18n';

const { t, locale } = useI18n();

const onChange = async (event: CustomEvent) => {
  const value = String(event.detail.value ?? '');
  if (isAppLocale(value)) {
    await setLocale(value);
  }
};
</script>

<style scoped>
.language-select {
  width: 100%;
  --padding-start: 0;
}
</style>
