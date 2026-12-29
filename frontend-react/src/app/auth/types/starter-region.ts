export type Starter = {
  slug: string;
  name: string;
  portrait: string | null;
};

export type StarterRegion = {
  name: string;
  starters: Starter[];
};
