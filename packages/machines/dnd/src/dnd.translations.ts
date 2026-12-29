import type { IntlTranslations, TreeDropContext } from "./dnd.types"

export const defaultTranslations: IntlTranslations = {
  pickup: (source) =>
    `Picked up ${source}. Press Tab to navigate to a drop target, then press Enter to drop, or press Escape to cancel.`,
  dragOver: (_source, target, placement, tree) => {
    if (placement === "on") return `Over ${target}. Press Enter to drop.`
    return `${placement === "before" ? "Before" : "After"} ${target}${describeTree(tree)}. Press Enter to drop.`
  },
  dragOrigin: (source) => `${source} is back where it started.`,
  drop: (source, target, placement, tree) => {
    if (placement === "on") return `Dropped ${source} on ${target}.`
    return `Dropped ${source} ${placement} ${target}${describeTree(tree)}.`
  },
  cancel: (source) => `Cancelled dragging ${source}.`,
  instructions: "Press Enter or Space to start dragging.",
  roleDescription: "draggable",
}

export const treeTranslations: Partial<IntlTranslations> = {
  pickup: (source) =>
    `Picked up ${source}. Use the Up and Down arrow keys to move, and Left and Right to change the level. Press Enter to drop, or Escape to cancel.`,
}

function describeTree(tree: TreeDropContext | undefined) {
  if (!tree) return ""
  return tree.parent == null ? ", at the top level" : `, in ${tree.parent}, level ${tree.depth}`
}
