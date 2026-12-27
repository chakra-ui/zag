import type { Rename } from "./rename"

/** `@zag-js/*` packages that are not state machines. */
export const NON_MACHINE_PACKAGES = new Set([
  "anatomy",
  "anatomy-icons",
  "aria-hidden",
  "auto-resize",
  "collection",
  "color-utils",
  "core",
  "date-utils",
  "dismissable",
  "docs",
  "dom-query",
  "file-utils",
  "focus-trap",
  "focus-visible",
  "fuzzy",
  "highlight-word",
  "hotkeys",
  "i18n-utils",
  "interact-outside",
  "json-tree-utils",
  "live-region",
  "popper",
  "preact",
  "react",
  "rect-utils",
  "remove-scroll",
  "safe-area",
  "scroll-snap",
  "solid",
  "store",
  "stringify-state",
  "svelte",
  "types",
  "utils",
  "vanilla",
  "virtualizer",
  "vue",
])

/** Module exports renamed, by package (`ns.x`, `ns.X` types and named imports). */
export const EXPORT_RENAMES: Record<string, Rename[]> = {
  "floating-panel": [
    { from: "resizeTriggerAxes", to: "resizeTriggerPlacements" },
    { from: "ResizeTriggerAxis", to: "HandlePlacement" },
  ],
  "image-cropper": [
    { from: "handles", to: "placements" },
    { from: "HandlePosition", to: "HandlePlacement" },
  ],
  marquee: [{ from: "PauseStatusDetails", to: "PlayingChangeDetails" }],
}

export interface PackageMove {
  to: string
  renames?: Rename[]
  /** Exports that moved somewhere else than `to` */
  split?: Array<{ to: string; names: string[] }>
  /** Exports with no v2 equivalent */
  removed?: string[]
}

/** Utility packages folded into `@zag-js/utils` and `@zag-js/dom-query` entrypoints. */
export const PACKAGE_MOVES: Record<string, PackageMove> = {
  anatomy: { to: "@zag-js/utils/anatomy" },
  "aria-hidden": { to: "@zag-js/dom-query/inert", renames: [{ from: "ariaHidden", to: "inertOutside" }] },
  "auto-resize": { to: "@zag-js/dom-query/auto-resize" },
  "color-utils": { to: "@zag-js/utils/color" },
  "date-utils": { to: "@zag-js/utils/date" },
  dismissable: { to: "@zag-js/dom-query/dismissable" },
  "file-utils": { to: "@zag-js/utils/file" },
  "focus-trap": { to: "@zag-js/dom-query/focus-trap" },
  "focus-visible": { to: "@zag-js/dom-query/focus-visible" },
  "highlight-word": { to: "@zag-js/utils/search", removed: ["HighlightSpan"] },
  "i18n-utils": {
    to: "@zag-js/utils/i18n",
    split: [{ to: "@zag-js/utils/search", names: ["createFilter", "FilterOptions", "FilterReturn"] }],
  },
  "interact-outside": { to: "@zag-js/dom-query/interact-outside" },
  "json-tree-utils": { to: "@zag-js/utils/json-tree" },
  "live-region": { to: "@zag-js/dom-query/live-region" },
  "rect-utils": {
    to: "@zag-js/utils/geometry",
    split: [
      {
        to: "@zag-js/dom-query",
        names: ["getElementRect", "getWindowRect", "ElementRectOptions", "WindowRectOptions"],
      },
    ],
    removed: ["AffineTransform", "ScalingOptions", "debugPolygon", "fromRange", "getViewportRect", "resizeRect"],
  },
  "remove-scroll": { to: "@zag-js/dom-query/scroll-lock", renames: [{ from: "preventBodyScroll", to: "lockScroll" }] },
  "safe-area": { to: "@zag-js/dom-query/safe-area", renames: [{ from: "SafeAreaState", to: "SafeAreaPhase" }] },
  "scroll-snap": { to: "@zag-js/dom-query/scroll-snap" },
}

/** Packages with no v2 version, and what to use instead */
export const REMOVED_PACKAGES: Record<string, string> = {
  "cascade-select":
    "`@zag-js/cascade-select` is removed in v2. Use one select per level, or a listbox that shows one level at a time.",
}
