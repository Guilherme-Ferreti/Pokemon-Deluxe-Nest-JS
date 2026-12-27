import type { NavigationGuardReturn } from 'vue-router';
import { apiGet } from '@/shared/lib/api';
import type { Session } from '../types/session';

export async function guestOnly(): Promise<NavigationGuardReturn> {
  try {
    const { user } = await apiGet<Session>('/auth/session');

    return user ? { name: 'home' } : true;
  } catch {
    return true;
  }
}
