import type { StepDetails } from "@zag-js/tour"
import type { HandlePlacement } from "@zag-js/image-cropper"

import { countryList } from "./country-list"
export { locationData, type LocationNode } from "./locations"
export { paginationData } from "./pagination"
export { listboxData, type ListboxOption } from "./listbox"
export * from "./scheduler"
export * from "./json-tree"
export * from "./marquee"
export * from "./radio-group"
export * from "./scroll-area"

export const selectData = countryList.map((country) => ({
  label: `${country.name} (${country.code})`,
  value: country.code,
}))

export const accordionData = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "contact", label: "Contact" },
]

export const accordionFaqData = [
  {
    value: "shipping",
    title: "How long does shipping take?",
    content: "Orders ship within 2 business days. Standard delivery takes 3–5 days, express takes 1–2.",
  },
  {
    value: "returns",
    title: "What is your return policy?",
    content: "Unused items can be returned within 30 days for a full refund. Return shipping is free.",
  },
  {
    value: "payment",
    title: "Which payment methods do you accept?",
    content: "We accept all major cards, PayPal, and Apple Pay. Invoices are available for business accounts.",
  },
  {
    value: "support",
    title: "How do I contact support?",
    content: "Email support@example.com or use the chat in your dashboard. We reply within one business day.",
  },
]

export const avatarData = {
  full: [
    "https://randomuser.me/api/portraits/women/44.jpg",
    "https://randomuser.me/api/portraits/men/32.jpg",
    "https://randomuser.me/api/portraits/women/68.jpg",
    "https://randomuser.me/api/portraits/men/75.jpg",
  ],
  broken: "https://avatar.invalid/missing.jpg",
}

export const comboboxData = [
  { label: "Zambia", code: "ZA" },
  { label: "Benin", code: "BN" },
  { label: "Canada", code: "CA" },
  { label: "United States", code: "US" },
  { label: "Japan", code: "JP" },
  { label: "Nigeria", code: "NG" },
  { label: "Albania", code: "AL" },
  { label: "Algeria", code: "DZ" },
  { label: "American Samoa", code: "AS" },
  { label: "Andorra", code: "AD" },
  { label: "Angola", code: "AO" },
  { label: "Anguilla", code: "AI" },
  { label: "Antarctica", code: "AQ" },
  { label: "Australia", code: "AU" },
  { label: "Austria", code: "AT" },
  { label: "Azerbaijan", code: "AZ" },
  { label: "Bahamas", code: "BS" },
  { label: "Bahrain", code: "BH" },
  { label: "Madagascar", code: "MG" },
  { label: "Malawi", code: "MW" },
  { label: "Malaysia", code: "MY" },
  { label: "Maldives", code: "MV" },
  { label: "Mali", code: "ML" },
  { label: "Malta", code: "MT" },
  { label: "Togo", code: "TG" },
  { label: "Tokelau", code: "TK" },
  { label: "Tonga", code: "TO" },
  { label: "Trinidad and Tobago", code: "TT" },
  { label: "Tunisia", code: "TN" },
]

export const tabsData = [
  {
    id: "nils",
    label: "Nils Frahm",
    content: `
    Nils Frahm is a German musician, composer and record producer based in Berlin. He is known for combining
            classical and electronic music and for an unconventional approach to the piano in which he mixes a grand
            piano, upright piano, Roland Juno-60, Rhodes piano, drum machine, and Moog Taurus.
    `,
  },
  {
    id: "agnes",
    label: "Agnes Obel",
    content: `
    Agnes Caroline Thaarup Obel is a Danish singer/songwriter. Her first album, Philharmonics, was released by
            PIAS Recordings on 4 October 2010 in Europe. Philharmonics was certified gold in June 2011 by the Belgian
            Entertainment Association (BEA) for sales of 10,000 Copies.
    `,
  },
  {
    id: "joke",
    label: "Joke",
    content: `
    Fear of complicated buildings: A complex complex complex. When will this end? This is the end of the story.
    Some extra text to make the content longer. Come and see the world. The world is a great place.
    `,
  },
]

export const menuData = [
  [
    { label: "New File", value: "new-file" },
    { label: "New Tab", value: "new-tab" },
    { label: "New Window", value: "new-win" },
    { label: "More Tools →", value: "more-tools", trigger: true },
    { label: "Export", value: "export" },
    { label: "Go to Google...", value: "google" },
  ],
  [
    { label: "Save Page As...", value: "save-page" },
    { label: "Create Shortcuts", value: "shortcut" },
    { label: "Name Window...", value: "name-win" },
    { label: "Open nested →", value: "open-nested", trigger: true },
    { label: "Switch Window", value: "switch-win" },
    { label: "New Terminal", value: "new-term" },
  ],
  [
    { label: "Welcome", value: "welcome" },
    { label: "Playground", value: "playground" },
    { label: "Export", value: "export" },
  ],
]

export const menuFilterData = {
  actions: [
    { label: "New file", value: "new-file" },
    { label: "Open file", value: "open-file" },
    { label: "Save", value: "save" },
    { label: "Save as", value: "save-as" },
    { label: "Rename", value: "rename" },
    { label: "Duplicate", value: "duplicate" },
    { label: "Download a copy", value: "download" },
    { label: "Delete", value: "delete" },
  ],
  folders: [
    { label: "Inbox", value: "inbox" },
    { label: "Projects", value: "projects" },
    { label: "Archive", value: "archive" },
    { label: "Design reviews", value: "design-reviews" },
    { label: "Personal", value: "personal" },
    { label: "Receipts", value: "receipts" },
  ],
}

export const menuOptionData = {
  order: [
    { label: "Ascending", value: "asc" },
    { label: "Descending", value: "desc" },
    { label: "None", value: "none" },
  ],
  type: [
    { label: "Email", value: "email" },
    { label: "Phone", value: "phone" },
    { label: "Address", value: "address" },
  ],
}

export const radioData = [
  { id: "apple", label: "Apples" },
  { id: "orange", label: "Oranges" },
  { id: "mango", label: "Mangoes" },
  { id: "grape", label: "Grapes" },
]

export const carouselData = [
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=500&h=300&fit=crop",
  "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=500&h=300&fit=crop",
  "https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=500&h=300&fit=crop",
  "https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=500&h=300&fit=crop",
  "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=500&h=300&fit=crop",
  "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=500&h=300&fit=crop",
]

export const toggleGroupData = [
  { value: "bold", label: "B" },
  { value: "italic", label: "I" },
  { value: "underline", label: "U" },
]

export const toolbarData = [
  { id: "cut", label: "Cut" },
  { id: "copy", label: "Copy" },
  { id: "paste", label: "Paste" },
]

export const gridListGroupedData = [
  { id: "fav-zag", name: "Zag.js", url: "https://zagjs.com", category: "Favorites" },
  { id: "fav-panda", name: "Panda CSS", url: "https://panda-css.com", category: "Favorites" },
  { id: "fav-ark", name: "Ark UI", url: "https://ark-ui.com", category: "Favorites" },
  { id: "tools-vite", name: "Vite", url: "https://vitejs.dev", category: "Tools" },
  { id: "tools-vitest", name: "Vitest", url: "https://vitest.dev", category: "Tools" },
  { id: "tools-pnpm", name: "pnpm", url: "https://pnpm.io", category: "Tools" },
  { id: "fw-react", name: "React", url: "https://react.dev", category: "Frameworks" },
  { id: "fw-vue", name: "Vue", url: "https://vuejs.org", category: "Frameworks" },
  { id: "fw-svelte", name: "Svelte", url: "https://svelte.dev", category: "Frameworks" },
  { id: "fw-solid", name: "SolidJS", url: "https://solidjs.com", category: "Frameworks" },
]

export const gridListGridData = [
  { id: "apple", name: "Apple", icon: "🍎" },
  { id: "banana", name: "Banana", icon: "🍌" },
  { id: "cherry", name: "Cherry", icon: "🍒" },
  { id: "grapes", name: "Grapes", icon: "🍇" },
  { id: "kiwi", name: "Kiwi", icon: "🥝" },
  { id: "lemon", name: "Lemon", icon: "🍋" },
  { id: "mango", name: "Mango", icon: "🥭" },
  { id: "orange", name: "Orange", icon: "🍊" },
  { id: "peach", name: "Peach", icon: "🍑" },
  { id: "pear", name: "Pear", icon: "🍐" },
  { id: "pineapple", name: "Pineapple", icon: "🍍" },
  { id: "strawberry", name: "Strawberry", icon: "🍓" },
]

export const gridListData = [
  { id: "INBOX", name: "Inbox", description: "Unread messages and updates", badge: "42" },
  { id: "STARRED", name: "Starred", description: "Messages you marked important", badge: "7" },
  { id: "SENT", name: "Sent", description: "Messages you've sent", badge: "128" },
  { id: "DRAFTS", name: "Drafts", description: "Unfinished messages", badge: "3" },
  { id: "ARCHIVE", name: "Archive", description: "Older threads you've archived", badge: "1.2k" },
  { id: "SPAM", name: "Spam", description: "Filtered suspicious messages", badge: "14" },
  { id: "TRASH", name: "Trash", description: "Deleted messages", badge: "0" },
]

export const treeViewData = {
  name: "",
  children: [
    {
      name: "src",
      children: [{ name: "index.js" }, { name: "styles.css" }],
    },
    {
      name: "node_modules",
      children: [
        {
          name: "zag-js",
          children: [{ name: "treeview.mjs" }],
        },
        { name: "react", children: [{ name: "bundle.js" }] },
      ],
    },
    {
      name: ".npmignore",
    },
    {
      name: "package.json",
    },
    {
      name: "panda.config.ts",
    },
  ],
}

export const tourDataWithEffect: StepDetails[] = [
  {
    type: "floating",
    placement: "bottom-end",
    id: "step-0",
    title: "Step 1. Controls",
    description: "Use them to change the context properties",
    actions: [{ label: "Show me the tour", action: "next" }],
  },
  {
    type: "tooltip",
    id: "step-1",
    title: "Step 1. Controls",
    description: "Use them to change the context properties",
    target: () => document.querySelector<HTMLElement>(".toolbar nav button:nth-child(1)"),
    actions: [
      { label: "Previous", action: "previous" },
      { label: "Next", action: "next" },
    ],
  },
  {
    type: "wait",
    id: "step-xx",
    title: "Step xx",
    description: "Wait for 2 seconds",
    effect({ show, next }) {
      show()
      let timer = setTimeout(next, 5000)
      return () => clearTimeout(timer)
    },
  },
  {
    type: "tooltip",
    id: "step-2",
    title: "Step 2. Visualizer",
    description: "Use them to see the state of the tour. Click the Visualizer button to proceed.",
    target: () => document.querySelector<HTMLElement>(".toolbar nav button:nth-child(2)"),
    actions: [
      { label: "Previous", action: "previous" },
      { label: "Next", action: "next" },
    ],
  },
  {
    type: "tooltip",
    id: "step-4",
    title: "Step 4. Close",
    description: "Here's the context information",
    target: () => document.querySelector<HTMLElement>(".toolbar [data-content][data-active]"),
    placement: "left-start",
    actions: [{ label: "Finish", action: "dismiss" }],
  },
]

export const tourData: StepDetails[] = [
  {
    type: "dialog",
    id: "step-0",
    title: "Centered tour (no target)",
    description: "This is the center of the world. Ready to start the tour?",
    actions: [
      { label: "Skip", action: "skip" },
      { label: "Next", action: "next" },
    ],
  },
  {
    type: "tooltip",
    id: "step-1",
    title: "Step 1. Welcome",
    description: "To the new world",
    target: () => document.querySelector<HTMLElement>("#step-1"),
    actions: [
      { label: "Previous", action: "previous" },
      { label: "Next", action: "next" },
    ],
    effect({ show, update }) {
      const abort = new AbortController()

      fetch("https://api.github.com/users/octocat", { signal: abort.signal })
        .then((res) => res.json())
        .then((data) => {
          update({ title: data.name })
          show()
        })

      return () => {
        abort.abort("Network signal aborted")
      }
    },
  },
  {
    type: "tooltip",
    id: "step-2",
    title: "Step 2. Inside a scrollable container",
    description: "Using scrollIntoView(...) rocks!",
    target: () => document.querySelector<HTMLElement>("#step-2"),
    actions: [
      { label: "Previous", action: "previous" },
      { label: "Next", action: "next" },
    ],
  },
  {
    type: "tooltip",
    id: "step-2a",
    title: "Step 2a. Inside an Iframe container",
    description: "It calculates the offset rect correctly. Thanks to floating UI!",
    target: () => {
      const [frameEl] = Array.from(frames)
      return frameEl?.document.querySelector<HTMLElement>("#step-2a")
    },
    actions: [
      { label: "Previous", action: "previous" },
      { label: "Next", action: "next" },
    ],
  },
  {
    type: "tooltip",
    id: "step-3",
    title: "Step 3. Normal scrolling",
    description: "The new world is a great place",
    target: () => document.querySelector<HTMLElement>("#step-3"),
    actions: [
      { label: "Previous", action: "previous" },
      { label: "Next", action: "next" },
    ],
  },
  {
    type: "tooltip",
    id: "step-4",
    title: "Step 4. Close to bottom",
    description: "So nice to see the scrolling works!",
    target: () => document.querySelector<HTMLElement>("#step-4"),
    actions: [
      { label: "Previous", action: "previous" },
      { label: "Next", action: "next" },
    ],
  },
  {
    type: "dialog",
    id: "step-5",
    title: "You're all sorted! (no target)",
    description: "Thanks for trying out the tour. Enjoy the app!",
    actions: [{ label: "Finish", action: "dismiss" }],
  },
]

export const stepsData = [
  { value: "first", title: "First", description: "Contact Info" },
  { value: "second", title: "Second", description: "Date & Time", optional: true },
  { value: "third", title: "Third", description: "Select Rooms" },
]

export const tocData = [
  { value: "introduction", depth: 2, label: "Introduction" },
  { value: "getting-started", depth: 2, label: "Getting Started" },
  { value: "installation", depth: 3, label: "Installation" },
  { value: "configuration", depth: 3, label: "Configuration" },
  { value: "usage", depth: 2, label: "Usage" },
  { value: "basic-example", depth: 3, label: "Basic Example" },
  { value: "advanced-patterns", depth: 3, label: "Advanced Patterns" },
  { value: "api-reference", depth: 2, label: "API Reference" },
  { value: "troubleshooting", depth: 2, label: "Troubleshooting" },
]

export * as commandData from "../command"

// JSON Tree test data
const testArray = [1, 2, 3, 4, 5]
Object.defineProperties(testArray, {
  customProperty: { value: "custom value", enumerable: false, writable: false },
  anotherProperty: { value: 42, enumerable: false, writable: false },
})

const sparseArray = new Array(10)
sparseArray[9] = 9

class TestClass {
  name: string
  constructor() {
    this.name = "Test Class"
  }
}

export const jsonTreeData = {
  name: "John Doe",
  longString: "This is a long string that should be collapsed after 30 characters and show ellipsis",
  age: 30,
  email: "john.doe@example.com",
  tags: ["tag1", "tag2", "tag3"],
  address: {
    street: "123 Main St",
    city: "Anytown",
    state: "CA",
    zip: "12345",
  },
  testArray,
  sparseArray,
  map: new Map([
    ["key1", "value1"],
    ["key2", "value2"],
  ]),
  testClass: new TestClass(),
  elements: ["svelte", 123, false, true, null, undefined, 456n],
  functions: [
    function sum(a: number, b: number) {
      return a + b
    },
    async (promises: Promise<any>[]) => await Promise.all(promises),
    function* generator(a: number) {
      while (a--) {
        yield a
      }
    },
  ],
  set: new Set([1, 2, 3, 4, 5]),
  regex: /^[a-z0-9]+/g,
  case_insensitive: /^(?:[a-z0-9]+)foo.*?/i,
  date: new Date(2025, 6, 10),
  symbol: Symbol("test"),
  bigint: BigInt(123),
  null: null,
}

export const imageCropperPlacements: HandlePlacement[] = ["nw", "n", "ne", "e", "se", "s", "sw", "w"]

export const marqueeData = [
  { name: "Apple", logo: "🍎" },
  { name: "Banana", logo: "🍌" },
  { name: "Cherry", logo: "🍒" },
  { name: "Grape", logo: "🍇" },
]

export const tourLayoutShiftData: StepDetails[] = [
  {
    type: "tooltip",
    id: "first",
    title: "Resizing the target",
    description: "Resize the target while this step is open. The spotlight should follow it without sliding.",
    target: () => document.getElementById("layout-target"),
    actions: [{ label: "Next", action: "next" }],
  },
  {
    type: "tooltip",
    id: "same-target",
    title: "Same target again",
    description: "This step points at the same element, so nothing should animate on the way in.",
    target: () => document.getElementById("layout-target"),
    actions: [{ label: "Next", action: "next" }],
  },
  {
    type: "tooltip",
    id: "other-target",
    title: "A different target",
    description: "The spotlight animates across to this one, then snaps for any layout change after that.",
    target: () => document.getElementById("other-target"),
    actions: [{ label: "Previous", action: "previous" }],
  },
]

export const tourReplacedTargetData: StepDetails[] = [
  {
    id: "step-1",
    type: "tooltip",
    title: "Step 1",
    description: "This step follows its target, even when the page replaces the element.",
    target: () => document.querySelector<HTMLElement>("#target"),
    actions: [{ label: "Next", action: "next" }],
  },
  {
    id: "step-2",
    type: "tooltip",
    title: "Step 2",
    description: "This step points at the same target as the one before it.",
    target: () => document.querySelector<HTMLElement>("#target"),
    actions: [{ label: "Done", action: "dismiss" }],
  },
]

export const tourLateTargetData: StepDetails[] = [
  {
    id: "step-1",
    type: "tooltip",
    title: "Late target",
    description: "This step waits for its target, which renders after the default 3s timeout.",
    target: () => document.querySelector<HTMLElement>("#late-target"),
    actions: [{ label: "Done", action: "dismiss" }],
  },
]

// Groups interleave so the grouped (display) order differs from the source order
export const groupedData = [
  { label: "Apple", value: "apple", type: "Fruit" },
  { label: "Avocado", value: "avocado", type: "Vegetable" },
  { label: "Apricot", value: "apricot", type: "Fruit" },
  { label: "Asparagus", value: "asparagus", type: "Vegetable" },
  { label: "Banana", value: "banana", type: "Fruit" },
  { label: "Broccoli", value: "broccoli", type: "Vegetable" },
  { label: "Cherry", value: "cherry", type: "Fruit" },
  { label: "Carrot", value: "carrot", type: "Vegetable" },
  { label: "Celery", value: "celery", type: "Vegetable", disabled: true },
]
