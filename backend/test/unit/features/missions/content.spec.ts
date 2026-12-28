import { readFileSync } from 'node:fs';
import { InventoryItemType } from '../../../../src/common/types/inventory-item-type.enum.js';
import gameConfig from '../../../../src/config/game.config.js';
import { ACHIEVEMENTS } from '../../../../src/features/missions/content/achievements.js';
import { DAILY_MISSION_TEMPLATES } from '../../../../src/features/missions/content/daily-mission-templates.js';

const slugsIn = (file: string) => {
  const items = JSON.parse(
    readFileSync(`src/database/seeders/data/${file}.json`, 'utf8'),
  ) as { id: string }[];

  return items.map(({ id }) => id);
};

const slugsByType: Partial<Record<InventoryItemType, string[]>> = {
  [InventoryItemType.Pokeball]: slugsIn('pokeballs'),
  [InventoryItemType.SpecialItem]: slugsIn('special-items'),
};

describe('mission content', () => {
  it('only rewards items that are seeded', () => {
    const rewards = [
      ...ACHIEVEMENTS.map(({ reward }) => reward),
      ...DAILY_MISSION_TEMPLATES.map(({ reward }) => reward),
      gameConfig().missions.streakBonusReward,
    ];

    for (const item of rewards.flatMap(({ items }) => items)) {
      if ('slug' in item) {
        expect(slugsByType[item.itemType]).toContain(item.slug);
      }
    }
  });

  it('gives each achievement its own slug', () => {
    const slugs = ACHIEVEMENTS.map(({ slug }) => slug);

    expect(new Set(slugs).size).toBe(slugs.length);
  });
});
