import type { TreeCollection, TreeNode } from "@zag-js/collection"

/** The value itself, or the collapsed branch that hides it */
export function getVisibleValue(collection: TreeCollection<TreeNode>, expandedValue: string[], value: string): string {
  const path = collection.getValuePath(collection.getIndexPath(value))
  return path.find((ancestor) => !expandedValue.includes(ancestor)) ?? value
}

/** Swaps the selected nodes hidden inside a collapsed branch for the branch itself */
export function foldHiddenValues(
  collection: TreeCollection<TreeNode>,
  expandedValue: string[],
  selectedValue: string[],
  branchValue: string,
): string[] {
  if (expandedValue.includes(branchValue)) return selectedValue
  const hidden = new Set(collection.getDescendantValues(branchValue, { withBranch: true }))
  return selectedValue.map((value) => (hidden.has(value) ? branchValue : value))
}

export function isSelectable(collection: TreeCollection<TreeNode>, value: string): boolean {
  const node = collection.findNode(value)
  return node != null && !collection.getNodeDisabled(node)
}

/** Every value, without disabled nodes and what's inside them */
export function getSelectableValues(collection: TreeCollection<TreeNode>): string[] {
  const values = collection.getValues()
  const skipped = new Set<string>()
  for (const value of values) {
    if (skipped.has(value) || isSelectable(collection, value)) continue
    collection.getDescendantValues(value, { withBranch: true }).forEach((child) => skipped.add(child))
    skipped.add(value)
  }
  return values.filter((value) => !skipped.has(value))
}
