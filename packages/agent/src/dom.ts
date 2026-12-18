// Text never read to an agent
const kept = "[data-agent-secret], [data-agent-hidden]"

/** Its text, leaving out what's marked secret or hidden. Text in separate elements is joined with a space. */
export function textOf(el: Element | null | undefined): string {
  if (!el) return ""
  let text = ""
  let parent: Node | null = null
  const walker = el.ownerDocument.createTreeWalker(el, NodeFilter.SHOW_TEXT, {
    acceptNode: (node) =>
      node.parentElement?.closest(kept) && !el.closest(kept) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  })
  while (walker.nextNode()) {
    const node = walker.currentNode
    // Text the framework split inside one element ("Remove ", name, "?") stays together
    text += (parent && node.parentNode !== parent ? " " : "") + (node.nodeValue ?? "")
    parent = node.parentNode
  }
  return text.replace(/\s+/g, " ").trim()
}

const byIds = (el: Element, ids: string) => {
  const doc = el.ownerDocument
  return ids
    .split(/\s+/)
    .map((id) => textOf(doc.getElementById(id)))
    .filter(Boolean)
    .join(" ")
}

/** Its accessible name: aria-labelledby, aria-label, a label, a legend, or its text. */
export function nameOf(el: Element | null | undefined, useText = true): string | undefined {
  if (!el) return undefined
  const labelledBy = el.getAttribute("aria-labelledby")
  if (labelledBy) {
    const name = byIds(el, labelledBy)
    if (name) return name
  }
  const label = el.getAttribute("aria-label")?.trim()
  if (label) return label
  if (el.id) {
    const forLabel = el.ownerDocument.querySelector(`label[for="${CSS.escape(el.id)}"]`)
    if (forLabel) return textOf(forLabel)
  }
  if (el.localName === "fieldset") {
    const legend = Array.from(el.children).find((child) => child.localName === "legend")
    if (legend && textOf(legend)) return textOf(legend)
  }
  const wrapping = el.closest("label")
  if (wrapping) return textOf(wrapping)
  return useText ? textOf(el) || undefined : undefined
}

export const isShown = (el: Element | null | undefined): el is HTMLElement => {
  if (!el || !el.isConnected) return false
  const html = el as HTMLElement
  // display: contents has no box of its own, so it shows when a child does
  if (getComputedStyle(html).display === "contents") return Array.from(html.children).some(isShown)
  if (typeof html.checkVisibility === "function") return html.checkVisibility()
  return html.getClientRects().length > 0
}

const invalidSelector = "[aria-invalid='true']"

// A field's hint stays a description, not the error
const helperTextSelector = "[data-field-helper-text]"

/** The error it shows while marked invalid, or "Invalid" when it shows no text. */
export function errorOf(el: Element): string | undefined {
  const control = el.matches(invalidSelector) ? el : el.querySelector(invalidSelector)
  if (!control) return undefined

  const ids = control.getAttribute("aria-errormessage") ?? control.getAttribute("aria-describedby") ?? ""
  const messages = ids
    .split(/\s+/)
    .map((id) => control.ownerDocument.getElementById(id))
    .filter((target) => isShown(target) && !target.matches(helperTextSelector))
    .map((target) => textOf(target))
    .filter(Boolean)

  return messages.join(" ") || "Invalid"
}

// Not the aria-hidden a modal puts on the page behind it (`data-aria-hidden`): that page comes back
export const isOffLimits = (el: Element) =>
  !!el.closest("[data-agent-hidden], [aria-hidden='true']:not([data-aria-hidden])")

/** Marks an element disabled by itself, without its ancestors */
export const disabledSelector = "[disabled], [data-disabled], [aria-disabled='true']"

/** Why the user couldn't change it either: disabled (or inert, like behind a modal) or read-only. */
export function blockedOf(el: Element): "disabled" | "read-only" | undefined {
  if (el.matches(disabledSelector) || !!el.closest("[inert], fieldset:disabled")) {
    return "disabled"
  }
  if (el.matches("[readonly], [data-readonly], [aria-readonly='true']")) return "read-only"
  return undefined
}

const marks = ["data-agent-confirm", "data-agent-secret", "data-agent-hidden"]
const warned = new Set<string>()
let lastLook = 0

// Edit distance, to tell which mark a misspelled one meant
function distance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, index) => index)
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const above = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1))
      diagonal = above
    }
  }
  return row[b.length]
}

/** In development, warns once about a `data-agent-*` attribute that isn't a mark, like `data-agent-confim`. */
export function warnMisspelledMarks(doc: Document) {
  if (typeof process !== "undefined" && process.env?.NODE_ENV === "production") return
  // The bridge reads the page several times per call
  const now = Date.now()
  if (now - lastLook < 1000) return
  lastLook = now
  const found = doc.evaluate(
    "//@*[starts-with(name(), 'data-agent-')]",
    doc,
    null,
    XPathResult.UNORDERED_NODE_SNAPSHOT_TYPE,
    null,
  )
  for (let index = 0; index < found.snapshotLength; index++) {
    const name = (found.snapshotItem(index) as Attr).name
    if (marks.includes(name) || warned.has(name)) continue
    warned.add(name)
    const meant = marks.reduce((best, mark) => (distance(name, mark) < distance(name, best) ? mark : best))
    // Too far off to be a typo, like the app's own data-agent-id
    if (distance(name, meant) > 2) continue
    console.warn(`[@zag-js/agent] ${name} isn't a mark the agent reads. Did you mean ${meant}?`)
  }
}

/** The names of the sections holding it, outermost first, like its tab and accordion item. */
export function sectionsOf(el: Element): string[] {
  const names: string[] = []
  let node: Element | null = el.parentElement

  while (node) {
    const name = isNamedSection(node) ? nameOf(node, false) : undefined
    if (name) names.unshift(name)
    node = node.parentElement
  }

  return names
}

// A tab panel or accordion item, a labelled <section>, or a fieldset
function isNamedSection(node: Element) {
  const role = node.getAttribute("role")
  const labelledBy = node.hasAttribute("aria-labelledby")
  if (labelledBy && (role === "tabpanel" || role === "region" || node.hasAttribute("hidden"))) return true
  if (node.localName === "section") return labelledBy || node.hasAttribute("aria-label")
  return node.localName === "fieldset"
}

/** Other text on the element's row, like the member name beside a menu trigger. */
export function rowOf(el: Element, name?: string): string | undefined {
  const row = el.closest("li, tr, [role='row']")
  if (!row) return undefined
  let text = textOf(row)
  const own = textOf(el)
  if (own) text = text.replace(own, " ")
  if (name) text = text.replace(name, " ")
  text = text.replace(/\s+/g, " ").trim()
  if (!text || text === name) return undefined
  return text
}

export function buttonsIn(container: Element | null | undefined) {
  if (!container) return []
  return Array.from(container.querySelectorAll<HTMLElement>("button, [role='button']")).filter(
    (button) => isShown(button) && !button.hasAttribute("disabled"),
  )
}

// Two frames, so the framework has rendered what a call changed. A hidden tab
// runs no frames, so a timer stands in there.
export const frames = () =>
  new Promise<void>((resolve) => {
    if (document.hidden) setTimeout(resolve, 32)
    else requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
  })

// The native setter, so frameworks that track the value see the input event
export function fillValue(el: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
  Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, value)
  el.dispatchEvent(new Event("input", { bubbles: true }))
  el.dispatchEvent(new Event("change", { bubbles: true }))
}

export const fold = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

export const wordsOf = (text: string): string[] => Array.from(fold(text).match(/[\p{L}\p{N}]+/gu) ?? [])

/** The candidate a step's text names: exact text first, else words in order, like "Admin" for "Make admin". */
export function matchText<T>(candidates: T[], text: string, textsOf: (candidate: T) => string[]): T | undefined {
  const needle = fold(text.trim())
  const exact = candidates.filter((candidate) => textsOf(candidate).some((each) => fold(each.trim()) === needle))
  if (exact.length) return exact[0]
  const words = wordsOf(text).join(" ")
  if (!words) return undefined
  const near = candidates.filter((candidate) =>
    textsOf(candidate).some((each) => ` ${wordsOf(each).join(" ")} `.includes(` ${words} `)),
  )
  if (near.length > 1) {
    throw new Error(
      `"${text}" fits ${near.map((candidate) => `"${textsOf(candidate)[0]}"`).join(" and ")}. Give the full text of the one you mean.`,
    )
  }
  return near[0]
}

// A secret's value: an agent may fill it, never read it
export const REDACTED = "[redacted]"

export const isSecret = (el: Element | null | undefined) =>
  !!el &&
  (!!el.closest("[data-agent-secret]") ||
    (el instanceof HTMLInputElement && el.type === "password") ||
    /^(cc-|one-time-code)/.test((el as HTMLInputElement).autocomplete ?? ""))
