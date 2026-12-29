// ==============================
// Grid and List Collections
// ==============================

export type CollectionItem = any

export interface CollectionMethods<T extends CollectionItem = CollectionItem> {
  /**
   * The item's unique value. A string item is its own value.
   * @default item.value
   */
  itemToValue: (item: T) => string
  /**
   * The item's text, for typeahead and labels
   * @default item.label ?? value
   */
  itemToString: (item: T) => string
  /**
   * Whether the item is disabled
   * @default item.disabled
   */
  isItemDisabled: (item: T) => boolean
}

export interface CollectionOptions<T extends CollectionItem = CollectionItem> extends Partial<CollectionMethods<T>> {
  /** The items. Values must be unique, since items are indexed by value. */
  items: Iterable<T> | Readonly<Iterable<T>>
  /** Returns the group key of each item */
  groupBy?: ((item: T, index: number) => string) | undefined
  /** The order of the groups: a compare function, the keys in order, or `asc`/`desc` by key */
  groupSort?: ((a: string, b: string) => number) | string[] | "asc" | "desc" | undefined
}

// ==============================
// Tree Collections
// ==============================

export type IndexPath = number[]

export type ValuePath = string[]

export interface TreeCollectionMethods<T> {
  /**
   * Whether a node is disabled
   * @default node.disabled
   */
  isNodeDisabled: (node: T) => boolean
  /**
   * The node's unique value
   * @default node.value
   */
  nodeToValue: (node: T) => string
  /**
   * The node's text, for typeahead and labels
   * @default node.label ?? value
   */
  nodeToString: (node: T) => string
  /**
   * The node's children. Returning `null` or `undefined` falls back to `node.children`.
   * @default node.children
   */
  nodeToChildren: (node: T) => any[] | undefined | null
  /**
   * How many children the node has before they load, for lazy trees
   * @default node.childrenCount
   */
  nodeToChildrenCount: (node: T) => number | undefined
}

export interface TreeCollectionOptions<T> extends Partial<TreeCollectionMethods<T>> {
  /** Rebuild a node after editing children stored in a custom field. */
  nodeToCreate?: ((node: T, children: T[]) => T) | undefined
  /**
   * The tree's root node. Its children are the top-level items
   */
  rootNode: T
}

export type TreeNode = any

export type FilePathTreeNode<T = TreeNode> = T & {
  children?: FilePathTreeNode<T>[] | undefined
}

export interface FlatTreeNodeMeta {
  _children: number[] | undefined
  _parent: number | undefined
  _index: number
}

export type FlatTreeNode<T = TreeNode> = T & FlatTreeNodeMeta

export interface TreeSkipFnArgs<T> {
  value: string
  node: T
  indexPath: number[]
}

export type TreeSkipFn<T> = (args: TreeSkipFnArgs<T>) => boolean | void

export interface TreeSkipOptions<T> {
  skip?: TreeSkipFn<T> | undefined
}

export interface DescendantOptions {
  withBranch?: boolean
}

export interface TreeDropDetails {
  /**
   * The values of the nodes to move
   */
  values: string[]
  /**
   * The value of the node they're dropped on or next to
   */
  target: string
  /**
   * `on` makes them the target's first children, `before` and `after` its siblings
   */
  placement: "before" | "after" | "on"
}
