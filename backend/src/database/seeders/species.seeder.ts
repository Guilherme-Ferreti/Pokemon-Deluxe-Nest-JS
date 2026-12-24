import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { GenderRate } from '../../common/types/gender-rate.enum.js';
import type { Generation } from '../../common/types/generation.enum.js';
import type { PokemonType } from '../../common/types/pokemon-type.enum.js';
import { NewSpecies, species } from '../schema/species.schema.js';
import type { SeedDatabase } from './seeder.types.js';

interface SpeciesJson {
  id: string;
  name: string;
  types: PokemonType[];
  pokedex_number: number;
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

const DATA_DIR = join(import.meta.dirname, 'data/species');
const GENERATIONS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
const BATCH_SIZE = 500;

export async function run(db: SeedDatabase): Promise<void> {
  const records = (await Promise.all(GENERATIONS.map(readGeneration))).flat();

  const rows = records
    .sort((a, b) => a.pokedex_number - b.pokedex_number)
    .map((record, index) => toRow(record, index + 1));

  for (let i = 0; i < rows.length; i += BATCH_SIZE) {
    await db.insert(species).values(rows.slice(i, i + BATCH_SIZE));
  }
}

async function readGeneration(generation: string): Promise<SpeciesJson[]> {
  const content = await readFile(
    join(DATA_DIR, `gen-${generation}.json`),
    'utf8',
  );

  return Object.values(JSON.parse(content) as Record<string, SpeciesJson>);
}

function toRow(record: SpeciesJson, pokedexOrder: number): NewSpecies {
  return {
    slug: record.id,
    name: record.name,
    types: record.types,
    pokedexNumber: record.pokedex_number,
    pokedexOrder,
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
    isBaby: record.is_baby,
    isLegendary: record.is_legendary,
    isMythical: record.is_mythical,
    isMega: record.is_mega,
    isGmax: record.is_gmax,
    isUltraBeast: record.is_ultra_beast,
    generation: String(record.generation) as Generation,
    catchRate: record.catch_rate,
    genderRate: String(record.gender_rate) as GenderRate,
    eggObtainable: record.egg_obtainable,
    evolutionStage: record.evolution_stage,
    wildMinLevel: record.wild_min_level,
    wildMaxLevel: record.wild_max_level,
  };
}
