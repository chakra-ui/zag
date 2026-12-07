import {
  type CollectionItem,
  type CollectionOptions,
  createListCollection,
  type ListCollection,
} from "@zag-js/collection"

export const collection = <T extends CollectionItem>(options: CollectionOptions<T>): ListCollection<T> => {
  return createListCollection(options)
}

collection.empty = (): ListCollection<CollectionItem> => {
  return createListCollection<CollectionItem>({ items: [] })
}

/** Whether a suggestion can be picked: it's in the list and not disabled */
export function isSelectable(collection: ListCollection<CollectionItem>, value: string | null) {
  const item = collection.find(value)
  return item != null && !collection.getItemDisabled(item)
}
