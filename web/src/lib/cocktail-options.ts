// The backend imposes no enum/allow-list for these fields (plain free-text
// columns) -- these are a pure frontend convention for the quick-select
// chips, easy to extend later without a migration.
export const METHOD_OPTIONS = ["Shaken", "Stirred", "Built", "Blended", "Muddled"] as const;
export const GLASSWARE_OPTIONS = [
  "Coupe",
  "Rocks",
  "Highball",
  "Nick & Nora",
  "Martini",
  "Collins",
  "Copper Mug",
  "Hurricane",
  "Margarita Glass",
  "Flute",
  "Julep Cup",
  "Snifter",
  "Shot Glass",
  "Wine Glass",
  "Pint Glass",
  "Tiki Mug",
] as const;
export const ICE_OPTIONS = ["Cubed", "Crushed", "Large Cube", "None"] as const;
