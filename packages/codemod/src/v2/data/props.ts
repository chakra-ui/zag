import type { Rename } from "./rename"

/** Focus props folded into `initialFocusEl` / `finalFocusEl`, by package */
export const FOCUS_MERGES: Record<string, Record<string, string>> = {
  popover: { autoFocus: "initialFocusEl", restoreFocus: "finalFocusEl" },
  dialog: { restoreFocus: "finalFocusEl" },
  drawer: { restoreFocus: "finalFocusEl" },
  "floating-panel": { restoreFocus: "finalFocusEl" },
  "color-picker": { openAutoFocus: "initialFocusEl" },
}

/** Machine prop key renames, by package */
export const PROP_RENAMES: Record<string, Rename[]> = {
  carousel: [
    { from: "slideCount", to: "count" },
    { from: "autoplay", to: "autoPlay" },
  ],
  "pin-input": [
    { from: "sanitizeValue", to: "normalizeValue" },
    { from: "type", to: "validationType" },
  ],
  "date-picker": [
    { from: "isDateUnavailable", to: "unavailable" },
    { from: "outsideDaySelectable", to: "allowOutsideDaySelection" },
  ],
  "date-input": [{ from: "isDateUnavailable", to: "unavailable" }],
  "tags-input": [{ from: "sanitizeValue", to: "normalizeValue" }],
  "async-list": [
    { from: "initialFilterText", to: "initialFilter" },
    { from: "initialSortDescriptor", to: "initialSorting" },
  ],
}

/** Keys renamed inside the `ids` and `translations` props. */
export const NESTED_RENAMES: Record<string, { ids?: Rename[]; translations?: Rename[] }> = {
  carousel: {
    ids: [
      { from: "prevTrigger", to: "previousTrigger" },
      { from: "itemGroup", to: "viewport" },
    ],
    translations: [{ from: "prevTrigger", to: "previousTrigger" }],
  },
  "date-picker": {
    ids: [{ from: "prevTrigger", to: "previousTrigger" }],
    translations: [{ from: "prevTrigger", to: "previousTrigger" }],
  },
  pagination: {
    ids: [{ from: "prevTrigger", to: "previousTrigger" }],
    translations: [
      { from: "prevTrigger", to: "previousTrigger" },
      { from: "prevTriggerLabel", to: "previousTriggerLabel" },
    ],
  },
  scheduler: {
    ids: [{ from: "prevTrigger", to: "previousTrigger" }],
    translations: [
      { from: "prevTrigger", to: "previousTrigger" },
      { from: "prevTriggerLabel", to: "previousTriggerLabel" },
    ],
  },
  steps: {
    ids: [{ from: "prevTrigger", to: "previousTrigger" }],
    translations: [{ from: "prevTrigger", to: "previousTrigger" }],
  },
  tour: { translations: [{ from: "prevStep", to: "previousStep" }] },
  "tags-input": {
    ids: [{ from: "itemDeleteTrigger", to: "itemRemoveTrigger" }],
    translations: [
      { from: "deleteTagTriggerLabel", to: "removeTagTriggerLabel" },
      { from: "tagDeleted", to: "tagRemoved" },
    ],
  },
  "file-upload": {
    ids: [{ from: "itemDeleteTrigger", to: "itemRemoveTrigger" }],
    translations: [{ from: "deleteFile", to: "removeFile" }],
  },
}

/** Machines whose close flags and outside handlers became one `dismissable` prop */
export const DISMISSABLE_PKGS = [
  "autocomplete",
  "cascade-select",
  "color-picker",
  "combobox",
  "dialog",
  "drawer",
  "hover-card",
  "menu",
  "popover",
  "select",
  "tour",
]

export const DISMISS_HANDLERS = [
  "onEscapeKeyDown",
  "onInteractOutside",
  "onPointerDownOutside",
  "onFocusOutside",
  "onRequestDismiss",
]

/** `dismissable` for each combination of the v1 flags, keyed `escape,outside` */
export const DISMISSABLE_VALUES: Record<string, string> = {
  "true,true": "true",
  "false,false": "false",
  "true,false": '({ reason }) => reason !== "interact-outside" && reason !== "focus-outside"',
  "false,true": '({ reason }) => reason !== "escape-key"',
}

export const DRAWER_SWIPE_ONLY = '({ reason }) => reason === "swipe" || reason === "parent-close"'

/** Props removed without replacement. */
export const REMOVED_PROPS: Record<string, string[]> = {
  accordion: ["loopFocus"],
  "pin-input": ["selectOnFocus"],
  popover: ["portalled"],
  tooltip: ["closeOnPointerDown"],
}

/**
 * Defaults that changed in v2. When a props object leaves the prop out, the
 * codemod reports it so the user can decide whether to keep the v1 behavior.
 */
export const CHANGED_DEFAULTS: Record<string, { prop: string; v1: string; note: string }> = {
  accordion: { prop: "collapsible", v1: "false", note: "accordion: `collapsible` now defaults to `true`" },
  listbox: {
    prop: "highlightOnHover",
    v1: "false",
    note: "listbox: `highlightOnHover` moved from `getItemProps` to the machine and now defaults to `true`",
  },
  "tags-input": { prop: "editable", v1: "true", note: "tags-input: `editable` now defaults to `false`" },
  toc: { prop: "multiple", v1: "true", note: "toc: `multiple` now defaults to `false`" },
  tooltip: { prop: "interactive", v1: "false", note: "tooltip: `interactive` now defaults to `true`" },
}

export function changedDefaultMessage(changed: { prop: string; v1: string; note: string }): string {
  return `${changed.note}. Pass \`${changed.prop}: ${changed.v1}\` to keep the v1 behavior.`
}
