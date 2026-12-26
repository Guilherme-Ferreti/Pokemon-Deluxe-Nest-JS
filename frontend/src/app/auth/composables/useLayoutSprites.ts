import { ref } from 'vue';
import { apiGet } from '@/shared/lib/api';

const sprites = ref<string[]>([]);
let request: Promise<void> | undefined;

async function load() {
  try {
    sprites.value = await apiGet<string[]>('/auth/layout-sprites');
  } catch {
    request = undefined;
  }
}

export function useLayoutSprites() {
  request ??= load();

  return sprites;
}
