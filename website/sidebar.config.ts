import type { IconType } from "react-icons/lib"
import { LuBlocks, LuBot, LuCompass, LuWrench } from "react-icons/lu"

/** A content folder under `data/`, also the first URL segment: `/{folder}/...` */
export type Folder =
  | "overview"
  | "guides"
  | "components"
  | "utilities"
  | "agents"

/**
 * A page slug. A bare slug is a page in the tab's own folder, `"folder/slug"` a
 * page in another folder. `"*"` lists every page of the tab's folder that no
 * tab lists, sorted by label.
 */
export type SidebarEntry = string

export interface SidebarTabConfig {
  id: string
  label: string
  icon: IconType
  /** The folder whose pages belong to this tab, even when no group lists them */
  folder: Folder
  /** The page the tab link opens; defaults to the tab's first page */
  index?: string
  /** Group label to page slugs, in sidebar order. An empty label renders no heading */
  groups: Record<string, SidebarEntry[] | "*">
}

/**
 * Labels and the `new` badge come from each page's frontmatter (`label`, `new`).
 * A page in a tab's folder that no tab lists keeps its URL, llms.txt entry and
 * search results, but stays out of the sidebar. See `lib/docs-tree.ts`.
 */
export const tabs: SidebarTabConfig[] = [
  {
    id: "overview",
    label: "Overview",
    icon: LuCompass,
    folder: "overview",
    groups: {
      "Get started": ["introduction", "installation", "migration", "changelog"],
      Concepts: [
        "concepts",
        "machines",
        "events",
        "context",
        "actions-and-guards",
        "effects",
        "scope",
        "reference",
      ],
      Guides: [
        "testing",
        "design-system",
        "custom-machine",
        "custom-framework",
      ],
    },
  },
  {
    id: "components",
    label: "Components",
    icon: LuBlocks,
    folder: "components",
    index: "/components",
    groups: {
      "Using components": [
        "guides/styling",
        "guides/composition",
        "guides/forms",
        "guides/layer-positioning",
        "guides/typescript",
      ],
      Components: "*",
    },
  },
  {
    id: "utilities",
    label: "Utilities",
    icon: LuWrench,
    folder: "utilities",
    index: "/utilities",
    groups: {
      // a building block for the others, so it sits here; its URL stays under /components
      Animation: ["components/presence"],
      Data: ["async-list", "infinite-scroll", "virtualizer", "storage"],
      Collection: [
        "list-collection",
        "grid-collection",
        "tree-collection",
        "page-list-collection",
      ],
      Text: ["search", "query"],
      i18n: [
        "format-number",
        "format-bytes",
        "format-list",
        "format-relative-time",
        "format-time",
        "collator",
        "text-direction",
        "locale",
      ],
      Interaction: [
        "dismissable",
        "dnd",
        "focus-trap",
        "hotkeys",
        "input-mask",
        "positioning",
        "scroll-lock",
      ],
      Gestures: ["press", "long-press", "drag", "swipe"],
      Accessibility: ["inert-outside", "live-region"],
    },
  },
  {
    id: "agents",
    label: "Agents",
    icon: LuBot,
    folder: "agents",
    groups: {
      "Build with agents": ["overview", "skills", "prompts", "llms-txt"],
      "Agents in your app": [
        "agent-tools",
        "run-steps",
        "permissions",
        "changes",
        "server",
        "webmcp",
        "custom-components",
        "benchmark",
        "reference",
      ],
    },
  },
]

/** Unlisted `data/guides` pages belong to this tab */
export const guidesTab = "components"
