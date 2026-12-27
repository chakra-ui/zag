import type { TreeCollection } from "@zag-js/collection"

/** The path up to its first disabled item */
function getEnabledPath(collection: TreeCollection<any>, path: string[]): string[] {
  const end = path.findIndex((_, index) => {
    const node = collection.at(collection.getIndexPath(path.slice(0, index + 1)))
    return node != null && collection.getNodeDisabled(node)
  })
  return end === -1 ? path : path.slice(0, end)
}

/** The most recent selection that's enabled, or else the enabled part of the most recent one */
export function getInitialHighlight(collection: TreeCollection<any>, value: string[][]): string[] {
  const enabled = value.findLast((path) => getEnabledPath(collection, path).length === path.length)
  return enabled ?? getEnabledPath(collection, value[value.length - 1] ?? [])
}
