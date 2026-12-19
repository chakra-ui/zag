// Group order for the overview pages and the demo gallery. Each page names its group in its frontmatter

// Multiples of three where it can, so each group fills its rows of three cards
export const componentGroups = [
  "Inputs",
  "Selection",
  "Overlays & menus",
  "Pickers & values",
  "Navigation & layout",
  "Media & display",
] as const

export const utilityGroups = [
  "Collections & data",
  "Formatting & locale",
  "Interactions",
  "Layers & focus",
] as const

/** Where a page goes when its frontmatter names no group */
export const otherGroup = "More"
