import { type TreeCollection, type TreeNode, type IndexPath, type ValuePath } from "@zag-js/collection"
import type { Machine, Service } from "@zag-js/core"
import type { AnimationFrame } from "@zag-js/dom-query"
import type { CommonProperties, DirectionProperty, PropTypes } from "@zag-js/types"
import type { VisibleTree } from "./utils/visible-tree"
import type { createTreeState } from "./utils/tree-state"
import type { Typeahead } from "@zag-js/utils/search"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

export interface FocusChangeDetails<T extends TreeNode = TreeNode> {
  focusedValue: string | null
  focusedNode: T | null
}

/**
 * What expanded or collapsed branches:
 * - `node-click`: a branch was clicked with `expandOnClick`
 * - `expand-trigger`: a branch's expand trigger was pressed
 * - `keyboard`: Enter, an arrow key or `*` (expand siblings)
 * - `script`: `expand`, `collapse`, `expandParent` or `setExpandedValue` was called
 */
export type ExpandedChangeReason = "node-click" | "expand-trigger" | "keyboard" | "script"

export interface ExpandedChangeDetails<T extends TreeNode = TreeNode> {
  focusedValue: string | null
  expandedValue: string[]
  expandedNodes: T[]
  reason?: ExpandedChangeReason | undefined
}

/**
 * What changed the selection:
 * - `node-click`: a node was clicked
 * - `keyboard`: Enter, or Shift with an arrow, Home or End key
 * - `select-all`: Ctrl/Cmd+A selected every node
 * - `script`: `select`, `deselect`, `selectParent` or `setSelectedValue` was called
 */
export type SelectionChangeReason = "node-click" | "keyboard" | "select-all" | "script"

export interface SelectionChangeDetails<T extends TreeNode = TreeNode> {
  focusedValue: string | null
  selectedValue: string[]
  selectedNodes: T[]
  reason?: SelectionChangeReason | undefined
}

/**
 * What changed the checked nodes:
 * - `checkbox-click`: a node checkbox was clicked
 * - `keyboard`: Space on a node, or Space or Enter on its checkbox
 * - `script`: `toggleChecked`, `setChecked` or `clearChecked` was called
 */
export type CheckedChangeReason = "checkbox-click" | "keyboard" | "script"

export interface CheckedChangeDetails {
  checkedValue: string[]
  reason?: CheckedChangeReason | undefined
}

export interface RenameStartDetails<T extends TreeNode = TreeNode> {
  /**
   * The value (id) of the node being renamed
   */
  value: string
  /**
   * The node being renamed
   */
  node: T
  /**
   * The index path of the node
   */
  indexPath: IndexPath
}

export interface RenameCompleteDetails {
  /**
   * The value (id) of the node being renamed
   */
  value: string
  /**
   * The new label for the node
   */
  label: string
  /**
   * The index path of the node
   */
  indexPath: IndexPath
}

export interface LoadChildrenDetails<T extends TreeNode = TreeNode> {
  /**
   * The value path of the node whose children are being loaded
   */
  valuePath: ValuePath
  /**
   * The index path of the node whose children are being loaded
   */
  indexPath: IndexPath
  /**
   * The node whose children are being loaded
   */
  node: T
  /**
   * AbortSignal to cancel the loading operation
   */
  signal: AbortSignal
}

export interface LoadChildrenCompleteDetails<T extends TreeNode = TreeNode> {
  /**
   * The updated tree collection with the loaded children
   */
  collection: TreeCollection<T>
}

export interface NodeWithError<T extends TreeNode = TreeNode> {
  node: T
  error: Error
  indexPath: IndexPath
  valuePath: ValuePath
}

export interface LoadChildrenErrorDetails<T extends TreeNode = TreeNode> {
  /**
   * Array of nodes that failed to load children
   */
  nodes: NodeWithError<T>[]
}

export interface ScrollToIndexDetails<T extends TreeNode = TreeNode> {
  /**
   * The index of the node in the visible nodes array
   */
  index: number
  /**
   * The node being scrolled to
   */
  node: T
  /**
   * The index path of the node
   */
  indexPath: IndexPath
  /**
   * Function to get the DOM element for the node
   */
  getElement: () => HTMLElement | null
}

export interface VisibleNode<T extends TreeNode = TreeNode> {
  /**
   * The tree node
   */
  node: T
  /**
   * The index path of the node
   */
  indexPath: IndexPath
}

export interface IntlTranslations {
  treeLabel?: string | undefined
  renameInputLabel?: string | undefined
}

export interface ElementIds {
  root?: string | undefined
  tree?: string | undefined
  label?: string | undefined
  node?: ((value: string) => string) | undefined
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface TreeViewProps<T extends TreeNode = TreeNode> extends DirectionProperty, CommonProperties {
  /**
   * Specifies the localized strings that identifies the accessibility elements and their states
   */
  translations?: IntlTranslations | undefined
  /**
   * The indexed tree snapshot. Create a new collection when the tree structure changes.
   */
  collection?: TreeCollection<T> | undefined
  /**
   * The ids of the tree elements. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The controlled expanded node ids
   */
  expandedValue?: string[] | undefined
  /**
   * The initial expanded node ids when rendered.
   * Use when you don't need to control the expanded node value.
   */
  defaultExpandedValue?: string[] | undefined
  /**
   * The controlled selected node value
   */
  selectedValue?: string[] | undefined
  /**
   * The initial selected node value when rendered.
   * Use when you don't need to control the selected node value.
   */
  defaultSelectedValue?: string[] | undefined
  /**
   * The initial checked node value when rendered.
   * Use when you don't need to control the checked node value.
   */
  defaultCheckedValue?: string[] | undefined
  /**
   * The controlled checked node value
   */
  checkedValue?: string[] | undefined
  /**
   * The initial focused node value when rendered.
   * Use when you don't need to control the focused node value.
   */
  defaultFocusedValue?: string | null | undefined
  /**
   * The value of the focused node
   */
  focusedValue?: string | null | undefined
  /**
   * Whether the tree supports multiple selection
   * - "single": only one node can be selected
   * - "multiple": multiple nodes can be selected
   *
   * @default "single"
   */
  selectionMode?: "single" | "multiple" | undefined
  /**
   * Called when the tree is opened or closed
   */
  onExpandedChange?: ((details: ExpandedChangeDetails<T>) => void) | undefined
  /**
   * Called when the selection changes
   */
  onSelectionChange?: ((details: SelectionChangeDetails<T>) => void) | undefined
  /**
   * Called when the focused node changes
   */
  onFocusChange?: ((details: FocusChangeDetails<T>) => void) | undefined
  /**
   * Called when the checked value changes
   */
  onCheckedChange?: ((details: CheckedChangeDetails) => void) | undefined
  /**
   * Function to determine if a node can be renamed
   */
  canRename?: ((node: T, indexPath: IndexPath) => boolean) | undefined
  /**
   * Called when a node starts being renamed
   */
  onRenameStart?: ((details: RenameStartDetails<T>) => void) | undefined
  /**
   * Called before a rename is completed. Return false to prevent the rename.
   */
  onBeforeRename?: ((details: RenameCompleteDetails) => boolean) | undefined
  /**
   * Called when a node label rename is completed
   */
  onRenameComplete?: ((details: RenameCompleteDetails) => void) | undefined
  /**
   * Called when a node finishes loading children
   */
  onLoadChildrenComplete?: ((details: LoadChildrenCompleteDetails<T>) => void) | undefined
  /**
   * Called when loading children fails for one or more nodes
   */
  onLoadChildrenError?: ((details: LoadChildrenErrorDetails<T>) => void) | undefined
  /**
   * Whether clicking on a branch should open it or not
   * @default true
   */
  expandOnClick?: boolean | undefined
  /**
   * Whether the tree supports typeahead search
   * @default true
   */
  typeahead?: boolean | undefined
  /**
   * Function to load children for a node asynchronously.
   * When provided, branches will wait for this promise to resolve before expanding.
   */
  loadChildren?: ((details: LoadChildrenDetails<T>) => Promise<T[]>) | undefined
  /**
   * Function to scroll to a specific index.
   * Useful for virtualized tree views.
   */
  scrollToIndexFn?: ((details: ScrollToIndexDetails<T>) => void) | undefined
}

type PropsWithDefault =
  | "collection"
  | "selectionMode"
  | "expandOnClick"
  | "typeahead"
  | "defaultExpandedValue"
  | "defaultSelectedValue"

export type TreeLoadingStatus = "loading" | "loaded"

export type TreeLoadingStatusMap = Record<string, TreeLoadingStatus>

export interface TreeViewSchema<T extends TreeNode = TreeNode> {
  state: "idle" | "renaming"
  props: TreeViewProps<T>
  defaultPropKey: PropsWithDefault
  context: {
    expandedValue: string[]
    selectedValue: string[]
    checkedValue: string[]
    focusedValue: string | null
    loadingStatus: TreeLoadingStatusMap
    renamingValue: string | null
  }
  refs: {
    /** Why children loaded asynchronously are expanded, for `onExpandedChange` */
    expandReason: ExpandedChangeReason | undefined
    treeState: ReturnType<typeof createTreeState<T>>
    typeaheadState: Typeahead
    pendingAborts: Map<string, AbortController>
    focusNodeFrame: AnimationFrame
    renameSyncFrame: AnimationFrame
    renameFocusFrame: AnimationFrame
  }
  computed: {
    visibleTree: VisibleTree<T>
    checkedStates: Map<string, CheckedState>
    isTypingAhead: boolean
    isMultipleSelection: boolean
    isCheckboxMode: boolean
    visibleNodes: { node: T; indexPath: number[] }[]
  }
  action: string
  effect: string
  guard: string
}

export type TreeViewService<T extends TreeNode = TreeNode> = Service<TreeViewSchema<T>>

export type TreeViewMachine<T extends TreeNode = TreeNode> = Machine<TreeViewSchema<T>>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface NodeProps {
  /**
   * The tree node
   */
  node: TreeNode
  /**
   * The index path of the tree node
   */
  indexPath: number[]
}

export type NodeIndicatorType = "expanded" | "selected" | "checked" | "indeterminate"

export interface NodeIndicatorProps extends NodeProps {
  /**
   * The type of indicator
   * - "expanded": always visible, reflects open/closed state
   * - "selected": shown when the node is selected
   * - "checked": shown when the node is checked
   * - "indeterminate": shown when the node is indeterminate (partially checked)
   */
  type: NodeIndicatorType
}

export type CheckedState = boolean | "indeterminate"

export interface NodeState {
  /**
   * The id of the tree item
   */
  id: string
  /**
   * The value of the tree item
   */
  value: string
  /**
   * The index path of the tree item
   */
  indexPath: IndexPath
  /**
   * The value path of the tree item
   */
  valuePath: ValuePath
  /**
   * Whether the tree item is disabled
   */
  disabled: boolean
  /**
   * Whether the tree item is selected
   */
  selected: boolean
  /**
   * Whether the tree item is focused
   */
  focused: boolean
  /**
   * The depth of the tree item
   */
  depth: number
  /**
   * Whether the tree branch is expanded
   */
  expanded: boolean
  /**
   * Whether the tree item is a branch
   */
  isBranch: boolean
  /**
   * Whether the tree item is currently loading children
   */
  loading: boolean
  /**
   * Whether the tree item is checked
   */
  checked: CheckedState
  /**
   * Whether the tree item is currently being renamed
   */
  renaming: boolean
}

export type CheckedValueMap = Map<string, { type: "leaf" | "branch"; checked: CheckedState }>

export interface TreeViewApi<T extends PropTypes = PropTypes, V extends TreeNode = TreeNode> {
  /**
   * The tree collection data
   */
  collection: TreeCollection<V>
  /**
   * The value of the expanded nodes.
   */
  expandedValue: string[]
  /**
   * Sets the expanded value
   */
  setExpandedValue: (value: string[]) => void
  /**
   * The value of the selected nodes.
   */
  selectedValue: string[]
  /**
   * Sets the selected value
   */
  setSelectedValue: (value: string[]) => void
  /**
   * The value of the checked nodes
   */
  checkedValue: string[]
  /**
   * Toggles the checked value of a node
   */
  toggleChecked: (value: string, isBranch: boolean) => void
  /**
   * Sets the checked value of a node
   */
  setChecked: (value: string[]) => void
  /**
   * Clears the checked value of a node
   */
  clearChecked: VoidFunction
  /**
   * Returns the checked details of branch and leaf nodes
   */
  getCheckedMap: () => CheckedValueMap
  /**
   * Returns the visible nodes as a flat array of nodes and their index path.
   * Useful for rendering virtualized tree views.
   * The result is cached; treat the array and its index paths as read-only.
   */
  getVisibleNodes: () => VisibleNode<V>[]
  /**
   * Function to expand nodes.
   * If no value is provided, all nodes will be expanded
   */
  expand: (value?: string[]) => void
  /**
   * Function to collapse nodes
   * If no value is provided, all nodes will be collapsed
   */
  collapse: (value?: string[]) => void
  /**
   * Function to select nodes
   * If no value is provided, all nodes will be selected
   */
  select: (value?: string[]) => void
  /**
   * Function to deselect nodes
   * If no value is provided, all nodes will be deselected
   */
  deselect: (value?: string[]) => void
  /**
   * Function to focus a node by value
   */
  focus: (value: string) => void
  /**
   * Function to select the parent node of the focused node
   */
  selectParent: (value: string) => void
  /**
   * Function to expand the parent node of the focused node
   */
  expandParent: (value: string) => void
  /**
   * Function to start renaming a node by value
   */
  startRenaming: (value: string) => void
  /**
   * Function to submit the rename and update the node label
   */
  submitRenaming: (value: string, label: string) => void
  /**
   * Function to cancel renaming without changes
   */
  cancelRenaming: () => void
  /**
   * Returns the state of a node including whether it's selected, expanded,
   * focused, disabled, checked, loading, renaming, and its depth/path info.
   */
  getNodeState: (props: NodeProps) => NodeState

  getRootProps: () => T["element"]
  getLabelProps: () => T["element"]
  getTreeProps: () => T["element"]
  getNodeGroupProps: (props: NodeProps) => T["element"]
  getNodeGroupContentProps: (props: NodeProps) => T["element"]
  getNodeProps: (props: NodeProps) => T["element"]
  getNodeExpandTriggerProps: (props: NodeProps) => T["element"]
  getNodeTextProps: (props: NodeProps) => T["element"]
  getNodeIndicatorProps: (props: NodeIndicatorProps) => T["element"]
  getIndentGuideProps: (props: NodeProps) => T["element"]
  getNodeCheckboxProps: (props: NodeProps) => T["element"]
  getNodeRenameInputProps: (props: NodeProps) => T["input"]
  getNodeCellProps: (props: NodeProps) => T["element"]
}

export type { TreeNode } from "@zag-js/collection"
