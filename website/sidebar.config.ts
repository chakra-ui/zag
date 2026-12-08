import type { IconType } from "react-icons/lib"
import { LuBlocks, LuCode, LuCompass, LuWrench } from "react-icons/lu"

/** The URL section a page lives under: `/{section}/...` */
export type Section = "overview" | "guides" | "components" | "utilities"

export interface SidebarDoc {
  id: string
  label: string
  section: Section
  new?: boolean
  beta?: boolean
  /** external link instead of a docs page */
  href?: string
}

export interface SidebarGroup {
  label?: string
  items: SidebarDoc[]
}

export interface SidebarTab {
  id: string
  label: string
  icon: IconType
  /** The page the tab link opens; defaults to the tab's first page */
  index?: SidebarDoc
  groups: SidebarGroup[]
}

const docs = (section: Section, items: Omit<SidebarDoc, "section">[]) =>
  items.map((item) => ({ ...item, section }))

export const tabs: SidebarTab[] = [
  {
    id: "overview",
    label: "Overview",
    icon: LuCompass,
    groups: [
      {
        label: "Get started",
        items: [
          ...docs("overview", [
            { label: "Introduction", id: "introduction" },
            { label: "Installation", id: "installation" },
          ]),
          ...docs("guides", [{ label: "Migrating to v2", id: "migration" }]),
          ...docs("overview", [
            { label: "FAQ", id: "faq" },
            { label: "Changelog", id: "changelog" },
          ]),
        ],
      },
      {
        label: "Agents",
        items: docs("overview", [
          { label: "Skills", id: "skills" },
          { label: "LLMs.txt", id: "llms-txt" },
        ]),
      },
    ],
  },
  {
    id: "components",
    label: "Components",
    icon: LuBlocks,
    index: {
      label: "Components",
      id: "components",
      section: "overview",
      href: "/components",
    },
    groups: [
      {
        label: "Using components",
        items: docs("guides", [
          { label: "Styling & Animations", id: "styling" },
          { label: "Composition", id: "composition" },
          { label: "Forms", id: "forms", new: true },
          { label: "Layer & Positioning", id: "layer-positioning", new: true },
          { label: "TypeScript", id: "typescript", new: true },
        ]),
      },
      {
        label: "Components",
        items: docs("components", [
          { label: "Accordion", id: "accordion" },
          { label: "Angle Slider", id: "angle-slider" },
          { label: "Autocomplete", id: "autocomplete", new: true },
          { label: "Avatar", id: "avatar" },
          { label: "Carousel", id: "carousel" },
          { label: "Cascade Select", id: "cascade-select" },
          { label: "Checkbox", id: "checkbox" },
          { label: "Clipboard", id: "clipboard" },
          { label: "Collapsible", id: "collapsible" },
          { label: "Color Picker", id: "color-picker" },
          { label: "Combobox", id: "combobox" },
          { label: "Context Menu", id: "context-menu" },
          { label: "Date Input", id: "date-input" },
          { label: "Date Picker", id: "date-picker" },
          { label: "Dialog", id: "dialog" },
          { label: "Drawer", id: "drawer" },
          { label: "Editable", id: "editable" },
          { label: "Field", id: "field", new: true },
          { label: "Fieldset", id: "fieldset", new: true },
          { label: "File Upload", id: "file-upload" },
          { label: "Floating Panel", id: "floating-panel" },
          { label: "Hover Card", id: "hover-card" },
          { label: "Image Cropper", id: "image-cropper" },
          { label: "Listbox", id: "listbox" },
          { label: "Marquee", id: "marquee" },
          { label: "Menu", id: "menu" },
          { label: "Menubar", id: "menubar", new: true },
          { label: "Meter", id: "meter", new: true },
          { label: "Navigation Menu", id: "navigation-menu" },
          { label: "Number Flow", id: "number-flow", new: true },
          { label: "Number Input", id: "number-input" },
          { label: "Pagination", id: "pagination" },
          { label: "Password Input", id: "password-input" },
          { label: "Pin Input", id: "pin-input" },
          { label: "Popover", id: "popover" },
          { label: "Progress", id: "progress" },
          { label: "QR Code", id: "qr-code" },
          { label: "Query Input", id: "query-input", new: true },
          { label: "Radio Group", id: "radio-group" },
          { label: "Rating Group", id: "rating-group" },
          { label: "Scroll Area", id: "scroll-area" },
          { label: "Scroll Picker", id: "scroll-picker", new: true },
          { label: "Segmented Control", id: "segmented-control" },
          { label: "Select", id: "select" },
          { label: "Signature Pad", id: "signature-pad" },
          { label: "Slider", id: "slider" },
          { label: "Splitter", id: "splitter" },
          { label: "Steps", id: "steps" },
          { label: "Switch", id: "switch" },
          { label: "Tabs", id: "tabs" },
          { label: "Tags Input", id: "tags-input" },
          { label: "Timer", id: "timer" },
          { label: "Toast", id: "toast" },
          { label: "Toggle", id: "toggle" },
          { label: "Toggle Group", id: "toggle-group" },
          { label: "Toolbar", id: "toolbar", new: true },
          { label: "Tooltip", id: "tooltip" },
          { label: "Tour", id: "tour" },
          { label: "Tree View", id: "tree-view" },
        ]),
      },
    ],
  },
  {
    id: "utilities",
    label: "Utilities",
    icon: LuWrench,
    index: {
      label: "Utilities",
      id: "utilities",
      section: "overview",
      href: "/utilities",
    },
    groups: [
      {
        label: "Animation",
        // a building block for the others, so it sits here; its URL stays under /components
        items: docs("components", [{ label: "Presence", id: "presence" }]),
      },
      {
        label: "Data",
        items: docs("utilities", [
          { label: "Async List", id: "async-list" },
          { label: "Infinite Scroll", id: "infinite-scroll", new: true },
          { label: "Virtualizer", id: "virtualizer", new: true },
          { label: "Storage", id: "storage", new: true },
        ]),
      },
      {
        label: "Collection",
        items: docs("utilities", [
          { label: "List Collection", id: "list-collection", new: true },
          { label: "Grid Collection", id: "grid-collection", new: true },
          { label: "Tree Collection", id: "tree-collection", new: true },
          {
            label: "Page List Collection",
            id: "page-list-collection",
            new: true,
          },
        ]),
      },
      {
        label: "Text",
        items: docs("utilities", [
          { label: "Search", id: "search", new: true },
          { label: "Query", id: "query", new: true },
        ]),
      },
      {
        label: "i18n",
        items: docs("utilities", [
          { label: "Format Number", id: "format-number", new: true },
          { label: "Format Bytes", id: "format-bytes", new: true },
          { label: "Format List", id: "format-list", new: true },
          {
            label: "Format Relative Time",
            id: "format-relative-time",
            new: true,
          },
          { label: "Format Time", id: "format-time", new: true },
          { label: "Collator", id: "collator", new: true },
          { label: "Text Direction", id: "text-direction", new: true },
          { label: "Locale", id: "locale", new: true },
        ]),
      },
      {
        label: "Interaction",
        items: docs("utilities", [
          { label: "Dismissable", id: "dismissable", new: true },
          { label: "Drag and Drop", id: "dnd", new: true },
          { label: "Focus Trap", id: "focus-trap" },
          { label: "Hotkeys", id: "hotkeys" },
          { label: "Positioning", id: "positioning", new: true },
          { label: "Scroll Lock", id: "scroll-lock", new: true },
        ]),
      },
      {
        label: "Gestures",
        items: docs("utilities", [
          { label: "Press", id: "press", new: true },
          { label: "Long Press", id: "long-press", new: true },
          { label: "Drag", id: "drag", new: true },
          { label: "Swipe", id: "swipe", new: true },
        ]),
      },
      {
        label: "Accessibility",
        items: docs("utilities", [
          { label: "Inert Outside", id: "inert-outside", new: true },
          { label: "Live Region", id: "live-region", new: true },
        ]),
      },
    ],
  },
  {
    id: "guides",
    label: "Guides",
    icon: LuCode,
    groups: [
      {
        label: "Design system",
        items: docs("guides", [
          { label: "Overview", id: "design-system-overview" },
          { label: "Creating the hook", id: "design-system-hook" },
          { label: "Creating components", id: "design-system-components" },
          { label: "Styling components", id: "design-system-styling" },
        ]),
      },
      {
        label: "Custom machine",
        items: docs("guides", [
          { label: "Core concepts", id: "custom-machine-concepts" },
          { label: "TypeScript", id: "custom-machine-typescript" },
          { label: "Counter example", id: "custom-machine-example" },
        ]),
      },
      {
        label: "New framework",
        items: docs("guides", [
          { label: "Core concepts", id: "framework-adapter-concepts" },
          { label: "TypeScript", id: "framework-adapter-typescript" },
          { label: "Lit example", id: "framework-adapter-example" },
        ]),
      },
    ],
  },
]

const sectionLabels: Record<Section, string> = {
  overview: "Overview",
  guides: "Guides",
  components: "Components",
  utilities: "Utilities",
}

/** Every page grouped by URL section, in sidebar order. Used by the llms.txt routes. */
const sidebar = {
  docs: (Object.keys(sectionLabels) as Section[]).map((section) => ({
    type: "category" as const,
    id: section,
    label: sectionLabels[section],
    items: tabs
      .flatMap((tab) => tab.groups.flatMap((group) => group.items))
      .filter((item) => item.section === section)
      .map((item) => ({ type: "doc" as const, ...item })),
  })),
}

export default sidebar
