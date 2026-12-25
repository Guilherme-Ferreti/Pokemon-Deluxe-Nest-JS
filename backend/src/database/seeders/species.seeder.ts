import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { GenderRate } from '../../common/types/gender-rate.enum.js';
import type { Generation } from '../../common/types/generation.enum.js';
import type { PokemonType } from '../../common/types/pokemon-type.enum.js';
import { SpeciesTrait } from '../../common/types/species-trait.enum.js';
import { NewSpecies, species } from '../schemas/species.schema.js';
import { DATA_DIR, type SeedDatabase } from './seeder.types.js';

interface SpeciesJson {
  id: string;
  name: string;
  types: PokemonType[];
  pokedex_number: number;
  pokedex_order: number;
  genus: string;
  flavor_text: string;
  sprites: {
    back_default: string | null;
    back_female: string | null;
    back_shiny: string | null;
    back_shiny_female: string | null;
    front_default: string | null;
    front_female: string | null;
    front_shiny: string | null;
    front_shiny_female: string | null;
  };
  portraits: { regular: string | null; shiny: string | null };
  is_baby: boolean;
  is_legendary: boolean;
  is_mythical: boolean;
  is_mega: boolean;
  is_gmax: boolean;
  is_ultra_beast: boolean;
  generation: number;
  catch_rate: number | null;
  gender_rate: number;
  egg_obtainable: boolean;
  evolution_stage: number;
  wild_min_level: number | null;
  wild_max_level: number | null;
}

const BATCH_SIZE = 500;

export async function run(db: SeedDatabase) {
  const records = await getJsonRecords();

  const rows = records
    .sort((a, b) => a.pokedex_order - b.pokedex_order)
    .map((record) => toRow(record));

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    await db.insert(species).values(rows.slice(i, i + BATCH_SIZE));
  }
}

async function getJsonRecords(): Promise<SpeciesJson[]> {
  const files = [
    'species/gen-I.json',
    'species/gen-II.json',
    'species/gen-III.json',
    'species/gen-IV.json',
    'species/gen-V.json',
    'species/gen-VI.json',
    'species/gen-VII.json',
    'species/gen-VIII.json',
    'species/gen-IX.json',
  ];

  return (await Promise.all(files.map(getJsonRecordsFromFile))).flat();
}

async function getJsonRecordsFromFile(file: string): Promise<SpeciesJson[]> {
  const content = await readFile(join(DATA_DIR, file), 'utf8');

  return Object.values(JSON.parse(content) as Record<string, SpeciesJson>);
}

function toRow(record: SpeciesJson): NewSpecies {
  return {
    slug: record.id,
    name: record.name,
    types: record.types,
    pokedexNumber: record.pokedex_number,
    pokedexOrder: record.pokedex_order,
    genus: record.genus,
    textEntry: record.flavor_text,
    sprites: {
      backDefault: record.sprites.back_default,
      backFemale: record.sprites.back_female,
      backShiny: record.sprites.back_shiny,
      backShinyFemale: record.sprites.back_shiny_female,
      frontDefault: record.sprites.front_default,
      frontFemale: record.sprites.front_female,
      frontShiny: record.sprites.front_shiny,
      frontShinyFemale: record.sprites.front_shiny_female,
    },
    portraits: record.portraits,
    traits: toTraits(record),
    generation: String(record.generation) as Generation,
    catchRate: record.catch_rate,
    genderRate: String(record.gender_rate) as GenderRate,
    eggObtainable: record.egg_obtainable,
    evolutionStage: record.evolution_stage,
    wildMinLevel: record.wild_min_level,
    wildMaxLevel: record.wild_max_level,
  };
}

function toTraits(record: SpeciesJson): SpeciesTrait[] {
  const flags: Record<SpeciesTrait, boolean> = {
    [SpeciesTrait.Baby]: record.is_baby,
    [SpeciesTrait.Legendary]: record.is_legendary,
    [SpeciesTrait.Mythical]: record.is_mythical,
    [SpeciesTrait.Mega]: record.is_mega,
    [SpeciesTrait.Gmax]: record.is_gmax,
    [SpeciesTrait.UltraBeast]: record.is_ultra_beast,
  };

  return Object.values(SpeciesTrait).filter((trait) => flags[trait]);
}
