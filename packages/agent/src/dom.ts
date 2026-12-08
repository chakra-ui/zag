// Reading the page the way a person would name things on it.

// Text kept from agents: a secret's, and a hidden region's.
const kept = "[data-agent-secret], [data-agent-hidden]"

// Text nodes joined with spaces, so "Ada Okafor" and "Admin" in two cells don't run together. Text inside
// data-agent-secret or data-agent-hidden is left out, so a label or a row never reads it to an agent.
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
    // Text split by the framework inside one element ("Remove ", name, "?") stays together.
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

/** The element's accessible name, from aria-labelledby, aria-label, a label, or its text. */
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
  // An element with display: contents has no box of its own, like a custom element's host: it shows when
  // something inside it does.
  if (getComputedStyle(html).display === "contents") return Array.from(html.children).some(isShown)
  if (typeof html.checkVisibility === "function") return html.checkVisibility()
  return html.getClientRects().length > 0
}

// `aria-hidden` the app wrote hides a decorative part from agents too. The one a modal sets on the page behind it,
// marked `data-aria-hidden`, doesn't: that page is still there, and a dialog's steps can come back to it.
export const isOffLimits = (el: Element) =>
  !!el.closest("[data-agent-hidden], [aria-hidden='true']:not([data-aria-hidden])")

/**
 * Why a person couldn't change it either: disabled, including inside an `inert` region like the page behind a modal
 * dialog, or read-only. Zag marks its parts with `data-disabled` and `data-readonly`.
 */
export function blockedOf(el: Element): "disabled" | "read-only" | undefined {
  if (el.matches("[disabled], [data-disabled], [aria-disabled='true']") || !!el.closest("[inert], fieldset:disabled")) {
    return "disabled"
  }
  if (el.matches("[readonly], [data-readonly], [aria-readonly='true']")) return "read-only"
  return undefined
}

const marks = ["data-agent-confirm", "data-agent-secret", "data-agent-hidden"]
const warned = new Set<string>()
let lastLook = 0

// Letters two names differ by, to tell which mark a misspelled one meant.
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
  // At most once a second: the bridge reads the page several times in one call.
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
    // An attribute of the app's own, like data-agent-id, isn't a misspelling.
    if (distance(name, meant) > 2) continue
    console.warn(`[@zag-js/agent] ${name} isn't a mark the agent reads. Did you mean ${meant}?`)
  }
}

/** The sections that hold an element, like its tab panel and accordion item, by their trigger's text. */
export function sectionsOf(el: Element): string[] {
  const names: string[] = []
  let node: Element | null = el.parentElement
  while (node) {
    const role = node.getAttribute("role")
    if (
      node.hasAttribute("aria-labelledby") &&
      (role === "tabpanel" || role === "region" || node.hasAttribute("hidden"))
    ) {
      const name = nameOf(node, false)
      if (name) names.unshift(name)
    } else if (
      node.localName === "section" &&
      (node.hasAttribute("aria-labelledby") || node.hasAttribute("aria-label"))
    ) {
      // A labelled section, like "Account" around its own Delete button.
      const name = nameOf(node, false)
      if (name) names.unshift(name)
    } else if (node.localName === "fieldset") {
      // A fieldset, named by its legend.
      const name = nameOf(node, false)
      if (name) names.unshift(name)
    }
    node = node.parentElement
  }
  return names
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

// Native setter plus an input event, so React, Vue and others see the change.
export function fillValue(el: HTMLInputElement | HTMLTextAreaElement, value: string) {
  const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
  Object.getOwnPropertyDescriptor(proto, "value")?.set?.call(el, value)
  el.dispatchEvent(new Event("input", { bubbles: true }))
  el.dispatchEvent(new Event("change", { bubbles: true }))
}

export const fold = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()

export const wordsOf = (text: string): string[] => Array.from(fold(text).match(/[\p{L}\p{N}]+/gu) ?? [])

/**
 * The one candidate a step's text names: its exact text, else the one whose text holds the step's words in order,
 * like "Admin" for "Make admin". Two that fit the same way are refused, not guessed.
 */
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
      `"${text}" fits ${near.map((candidate) => `"${textsOf(candidate)[0]}"`).join(" and ")}. Use the whole text of one.`,
    )
  }
  return near[0]
}

// What a secret field shows instead of its value: one an agent may fill but never read.
export const REDACTED = "[redacted]"

export const isSecret = (el: Element | null | undefined) =>
  !!el &&
  (!!el.closest("[data-agent-secret]") ||
    (el instanceof HTMLInputElement && el.type === "password") ||
    /^(cc-|one-time-code)/.test((el as HTMLInputElement).autocomplete ?? ""))
