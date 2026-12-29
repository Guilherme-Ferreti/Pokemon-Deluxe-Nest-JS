import { useParams } from 'react-router';
import { useApiData } from '@/shared/hooks/useApiData';
import type { PlayerProfile } from '../types/player';

export function usePlayer() {
  const { playerId = '' } = useParams();

  return useApiData<PlayerProfile>(`/players/${encodeURIComponent(playerId)}`);
}
