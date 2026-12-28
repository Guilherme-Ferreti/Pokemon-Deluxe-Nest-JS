import type {
  Combatant,
  ExperienceGain,
} from '../schemas/battle-state.schema.js';

export interface TowerTeamMember extends Pick<
  Combatant,
  | 'speciesId'
  | 'level'
  | 'boost'
  | 'isShiny'
  | 'gender'
  | 'types'
  | 'moveIds'
  | 'maxHp'
  | 'currentHp'
> {
  pokemonId: string;
  savedExperience: number;
  payment: Omit<
    ExperienceGain,
    'combatantIndex' | 'isFromExperienceShare'
  > | null;
}
