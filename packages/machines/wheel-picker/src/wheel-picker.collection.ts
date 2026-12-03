import {
  createListCollection,
  type CollectionItem,
  type CollectionOptions,
  type ListCollection,
} from "@zag-js/collection"

export const collection = <T extends CollectionItem>(options: CollectionOptions<T>): ListCollection<T> => {
  return createListCollection<T>(options)
}

collection.empty = (): ListCollection<CollectionItem> => {
  return createListCollection<CollectionItem>({ items: [] })
}
