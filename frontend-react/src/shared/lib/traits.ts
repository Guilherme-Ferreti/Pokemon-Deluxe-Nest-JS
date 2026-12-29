import type { SpeciesTrait } from '@/shared/lib/labels';

const mutuallyExclusiveTraits: Record<SpeciesTrait, SpeciesTrait[]> = {
  baby: ['mega', 'gmax', 'legendary', 'mythical', 'ultra-beast'],
  legendary: ['mythical', 'baby', 'ultra-beast'],
  mythical: ['legendary', 'baby', 'ultra-beast'],
  mega: ['gmax', 'baby', 'ultra-beast'],
  gmax: ['mega', 'baby', 'ultra-beast'],
  'ultra-beast': ['baby', 'legendary', 'mythical', 'mega', 'gmax'],
};

export function isTraitExcludedBySelection(
  trait: string,
  selectedTraits: string[],
): boolean {
  return (mutuallyExclusiveTraits[trait as SpeciesTrait] ?? []).some(
    (excludingTrait) => selectedTraits.includes(excludingTrait),
  );
}
