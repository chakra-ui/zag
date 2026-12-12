/** Machines whose `prev-trigger` part and `prev*` members became `previous*` */
export const PREVIOUS_TRIGGER_SCOPES = ["carousel", "date-picker", "pagination", "scheduler", "steps"]

/**
 * Part renames, applied to `data-{scope}-{part}` attribute names.
 * Ordered longest-first so that `item-text` wins over `item`.
 */
export const PART_RENAMES: Array<{ scope: string; from: string; to: string }> = [
  ...PREVIOUS_TRIGGER_SCOPES.map((scope) => ({ scope, from: "prev-trigger", to: "previous-trigger" })),
  { scope: "carousel", from: "item-group", to: "viewport" },
  { scope: "tree-view", from: "branch-indent-guide", to: "indent-guide" },
  { scope: "tree-view", from: "branch-indicator", to: "node-indicator" },
  { scope: "tree-view", from: "branch-content", to: "node-group-content" },
  { scope: "tree-view", from: "branch-control", to: "node" },
  { scope: "tree-view", from: "branch-trigger", to: "node-expand-trigger" },
  { scope: "tree-view", from: "branch-text", to: "node-text" },
  { scope: "tree-view", from: "branch", to: "node-group" },
  { scope: "tree-view", from: "item-indicator", to: "node-indicator" },
  { scope: "tree-view", from: "item-text", to: "node-text" },
  { scope: "tree-view", from: "item", to: "node" },
  // removing an item leaves the value or file intact, so the trigger removes rather than deletes
  { scope: "tags-input", from: "item-delete-trigger", to: "item-remove-trigger" },
  { scope: "file-upload", from: "item-delete-trigger", to: "item-remove-trigger" },
]
