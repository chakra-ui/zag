import { PREVIOUS_TRIGGER_SCOPES } from "./parts"

export interface MemberRule {
  /** Packages whose `api` has this member in v1. */
  pkgs: string[]
  from: string
  to: string
  /**
   * The name is common outside zag (`loading`, `getItemProps`), so it is only
   * renamed when the receiver is known to be this package's api.
   */
  generic?: boolean
  /** Only exists in zag, so it is safe to rename even without an import. */
  unique?: boolean
  /** Extra argument handling, see script transform. */
  special?: "clear-highlight" | "indicator-expanded" | "indicator-selected"
}

const ASYNC_LIST = ["async-list"]
const TREE_VIEW = ["tree-view"]
const HIGHLIGHT = ["combobox", "select", "cascade-select"]

export const MEMBER_RULES: MemberRule[] = [
  {
    pkgs: ["tags-input", "file-upload"],
    from: "getItemDeleteTriggerProps",
    to: "getItemRemoveTriggerProps",
    unique: true,
  },
  { pkgs: ["file-upload"], from: "deleteFile", to: "removeFile", generic: true },
  { pkgs: ["editable"], from: "submit", to: "commit", generic: true },
  { pkgs: ["editable"], from: "setValue", to: "setInputValue", generic: true },
  { pkgs: PREVIOUS_TRIGGER_SCOPES, from: "getPrevTriggerProps", to: "getPreviousTriggerProps", unique: true },
  { pkgs: ["carousel"], from: "scrollPrev", to: "scrollPrevious" },
  { pkgs: ["marquee"], from: "resume", to: "play", generic: true },
  { pkgs: ["marquee"], from: "togglePause", to: "togglePlaying" },
  { pkgs: ["carousel"], from: "canScrollPrev", to: "canScrollPrevious" },
  // menu, select and listbox keep `getItemGroupProps`, so only a resolved carousel api is renamed
  { pkgs: ["carousel"], from: "getItemGroupProps", to: "getViewportProps", generic: true },
  { pkgs: ["date-picker", "scheduler"], from: "goToPrev", to: "goToPrevious" },
  { pkgs: ["pagination"], from: "goToPrevPage", to: "goToPreviousPage" },
  { pkgs: ["steps"], from: "goToPrevStep", to: "goToPreviousStep" },
  { pkgs: ["steps", "tour"], from: "hasPrevStep", to: "hasPreviousStep" },
  { pkgs: ["tabs"], from: "selectPrev", to: "selectPrevious" },
  { pkgs: ["tour"], from: "prev", to: "previous", generic: true },
  { pkgs: HIGHLIGHT, from: "setHighlightValue", to: "setHighlightedValue" },
  { pkgs: HIGHLIGHT, from: "clearHighlightValue", to: "setHighlightedValue", special: "clear-highlight" },
  { pkgs: ["listbox"], from: "highlightValue", to: "setHighlightedValue", generic: true },

  // tree view: unified node model
  { pkgs: TREE_VIEW, from: "getCellProps", to: "getNodeCellProps", generic: true },
  { pkgs: TREE_VIEW, from: "getBranchProps", to: "getNodeGroupProps", unique: true },
  { pkgs: TREE_VIEW, from: "getBranchControlProps", to: "getNodeProps", unique: true },
  { pkgs: TREE_VIEW, from: "getBranchContentProps", to: "getNodeGroupContentProps", unique: true },
  { pkgs: TREE_VIEW, from: "getBranchTextProps", to: "getNodeTextProps", unique: true },
  { pkgs: TREE_VIEW, from: "getBranchTriggerProps", to: "getNodeExpandTriggerProps", unique: true },
  { pkgs: TREE_VIEW, from: "getBranchIndentGuideProps", to: "getIndentGuideProps", unique: true },
  {
    pkgs: TREE_VIEW,
    from: "getBranchIndicatorProps",
    to: "getNodeIndicatorProps",
    unique: true,
    special: "indicator-expanded",
  },
  { pkgs: TREE_VIEW, from: "getItemProps", to: "getNodeProps", generic: true },
  { pkgs: TREE_VIEW, from: "getItemTextProps", to: "getNodeTextProps", generic: true },
  {
    pkgs: TREE_VIEW,
    from: "getItemIndicatorProps",
    to: "getNodeIndicatorProps",
    generic: true,
    special: "indicator-selected",
  },

  // async list
  { pkgs: ASYNC_LIST, from: "setFilterText", to: "setFilter", generic: true },
  { pkgs: ASYNC_LIST, from: "sort", to: "setSorting", generic: true },
  { pkgs: ASYNC_LIST, from: "filterText", to: "filter", generic: true },
  { pkgs: ASYNC_LIST, from: "sorting", to: "isSorting", generic: true },
  { pkgs: ASYNC_LIST, from: "sortDescriptor", to: "sorting", generic: true },
  { pkgs: ASYNC_LIST, from: "loading", to: "isLoading", generic: true },
  { pkgs: ASYNC_LIST, from: "empty", to: "isEmpty", generic: true },
  { pkgs: ["tags-input"], from: "atMax", to: "isAtMax", generic: true },
]

/** Members that were removed and need a manual change. */
export const REMOVED_MEMBERS: Array<{ pkgs: string[]; name: string; message: string }> = [
  ...["getEditTriggerProps", "getSubmitTriggerProps", "getCancelTriggerProps"].map((name) => ({
    pkgs: ["editable"],
    name,
    message: `editable: \`api.${name}\` is removed. Render your own button in the control part calling \`api.edit()\`, \`api.commit()\` or \`api.cancel()\`.`,
  })),
  {
    pkgs: ["pin-input"],
    name: "setValueAtIndex",
    message:
      "pin-input: `api.setValueAtIndex` is removed. Call `api.setValue` with the full value, e.g. `api.setValue(api.value.map((v, i) => (i === index ? char : v)))`.",
  },
  {
    pkgs: ["tags-input"],
    name: "setValueAtIndex",
    message:
      "tags-input: `api.setValueAtIndex` is removed. Call `api.setValue` with the full value, e.g. `api.setValue(api.value.with(index, tag))`.",
  },
  {
    pkgs: ["tags-input"],
    name: "clearInputValue",
    message: 'tags-input: `api.clearInputValue` is removed. Call `api.setInputValue("")`.',
  },
  {
    pkgs: ["timer"],
    name: "progressPercent",
    message:
      "timer: `api.progressPercent` is now `api.progress`, and it rises from 0 to 1 for a countdown too. Use `1 - api.progress` where a countdown's bar should drain.",
  },
  {
    pkgs: ["avatar"],
    name: "setSrc",
    message: "avatar: `api.setSrc` is removed. Update `src` on the image you render.",
  },
  {
    pkgs: ["popover"],
    name: "portalled",
    message:
      "popover: `api.portalled` is removed and popover always portals. Render the Portal unconditionally (`api.portalled ? Portal : Fragment` becomes `Portal`) and remove imports that are no longer used.",
  },
  {
    pkgs: ["color-picker"],
    name: "gamutOverlay",
    message: "color-picker: `api.gamutOverlay` is now `api.getGamutOverlay(props)`.",
  },
  {
    pkgs: ["number-input"],
    name: "valueAsNumber",
    message:
      "number-input: `valueAsNumber` is removed. `value` is now `number | null`; read the text from `formattedValue`.",
  },
]
