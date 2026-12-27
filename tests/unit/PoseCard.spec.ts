import { flushPromises, mount } from '@vue/test-utils';
import { describe, expect, test } from 'vitest';
import { createI18n } from 'vue-i18n';
import { createMemoryHistory, createRouter } from 'vue-router';
import PoseCard from '@/components/PoseCard.vue';
import uiEn from '@/locales/ui/en.json';

const i18n = createI18n({
  legacy: false,
  locale: 'en',
  messages: { en: uiEn },
});

async function mountPoseCard() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: { template: '<div />' } },
      { path: '/poses/:id', component: { template: '<div />' } },
    ],
  });

  await router.push('/');
  await router.isReady();

  const wrapper = mount(PoseCard, {
    props: {
      poseId: 'bridge',
      poseName: 'Bridge',
      imagePath: '/posesBasic/bridge.jpg',
    },
    global: {
      plugins: [router, i18n],
    },
  });

  return { wrapper, router };
}

describe('PoseCard.vue', () => {
  test('renders the pose name and image', async () => {
    const { wrapper } = await mountPoseCard();

    expect(wrapper.text()).toContain('Bridge');
    expect(wrapper.get('img').attributes('src')).toBe('/posesBasic/bridge.jpg');
    expect(wrapper.get('img').attributes('alt')).toBe('Bridge');
  });

  test('navigates to the pose detail route when clicked', async () => {
    const { wrapper, router } = await mountPoseCard();

    await wrapper.get('.pose-card').trigger('click');
    await flushPromises();

    expect(router.currentRoute.value.path).toBe('/poses/bridge');
  });
});
