import { isObject } from "@zag-js/utils/guard"
import { getComputedStyle } from "./style"

const ELEMENT_NODE: typeof Node.ELEMENT_NODE = 1
const DOCUMENT_NODE: typeof Node.DOCUMENT_NODE = 9
const DOCUMENT_FRAGMENT_NODE: typeof Node.DOCUMENT_FRAGMENT_NODE = 11
const TEXT_NODE: typeof Node.TEXT_NODE = 3

export const isElement = (el: any): el is Element =>
  isObject(el) && el.nodeType === ELEMENT_NODE && typeof el.nodeName === "string"

export const isHTMLElement = (el: any): el is HTMLElement =>
  isObject(el) && el.nodeType === ELEMENT_NODE && typeof el.nodeName === "string"

export const isDocument = (el: any): el is Document => isObject(el) && el.nodeType === DOCUMENT_NODE

export const isWindow = (el: any): el is Window => isObject(el) && el === el.window

export const getNodeName = (node: Node | Window): string => {
  if (isHTMLElement(node)) return node.localName || ""
  return "#document"
}

const ROOT_NODE_NAMES = new Set(["html", "body", "#document"])

export function isRootElement(node: Node): boolean {
  return ROOT_NODE_NAMES.has(getNodeName(node))
}

export const isNode = (el: any): el is Node => isObject(el) && el.nodeType !== undefined

export const isShadowRoot = (el: any): el is ShadowRoot =>
  isNode(el) && el.nodeType === DOCUMENT_FRAGMENT_NODE && "host" in el

export const isInputElement = (el: any): el is HTMLInputElement => isHTMLElement(el) && el.localName === "input"

export const isFileInputElement = (el: any): el is HTMLInputElement => isInputElement(el) && el.type === "file"

// Also counts `aria-disabled` and `data-disabled`, which keep the element focusable
export const isElementDisabled = (el: EventTarget | null): boolean => {
  if (!isHTMLElement(el)) return false
  const dataDisabled = el.getAttribute("data-disabled")
  return (
    el.hasAttribute("disabled") ||
    dataDisabled === "" ||
    dataDisabled === "true" ||
    el.getAttribute("aria-disabled") === "true"
  )
}

export const isAnchorElement = (el: HTMLElement | null | undefined): el is HTMLAnchorElement => !!el?.matches("a[href]")

export const isElementVisible = (el: Node) => {
  if (!isHTMLElement(el)) return false
  return el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0
}

/** Whether the page hides it from the user: `hidden`, `display: none`, `visibility: hidden` or `inert` */
export function isElementHidden(el: Element): boolean {
  if (el.closest("[inert]")) return true
  // Without `checkVisibility` (older Safari, jsdom), only the `hidden` attribute is seen
  if (!el.checkVisibility) return !!el.closest("[hidden]")
  // `checkVisibility` is false for `display: contents` (no box), so ask the parent
  if (getComputedStyle(el).display === "contents") {
    const parent = getParentElement(el)
    return parent ? isElementHidden(parent) : false
  }
  return !el.checkVisibility({ visibilityProperty: true })
}

const TEXTAREA_SELECT_REGEX = /^(textarea|select)$/

export function isEditableElement(el: HTMLElement | EventTarget | null) {
  if (el == null || !isHTMLElement(el)) return false
  try {
    return (
      (isInputElement(el) && el.selectionStart != null) ||
      TEXTAREA_SELECT_REGEX.test(el.localName) ||
      el.isContentEditable ||
      el.getAttribute("contenteditable") === "true" ||
      el.getAttribute("contenteditable") === ""
    )
  } catch {
    return false
  }
}

type Target = HTMLElement | EventTarget | null | undefined

/** The parent element, crossing out of a shadow root to its host */
export function getParentElement(node: Element): Element | null {
  const parentNode = node.parentNode
  if (isShadowRoot(parentNode)) return parentNode.host
  return parentNode as Element | null
}

export function getAncestorElements(node: Element | null): Element[] {
  const ancestors: Element[] = []
  while (node) {
    ancestors.push(node)
    node = getParentElement(node)
  }
  return ancestors
}

/** `Element.closest()` that also climbs out of shadow roots */
export function closest<T extends Element = HTMLElement>(el: Element | null, selector: string): T | null {
  const match = getAncestorElements(el).find((node) => node.nodeType === 1 && node.matches(selector))
  return (match as T | undefined) ?? null
}

/**
 * Whether `parent` contains `child` in the light tree, inside a shadow tree hosted under `parent`, or inside a
 * same-origin iframe under it
 */
export function contains(parent: Target, child: Target) {
  if (!parent || !child) return false
  if (!isHTMLElement(parent) || !isNode(child)) return false
  if (isHTMLElement(child) && parent === child) return true
  if (parent.contains(child)) return true
  const rootNode = child.getRootNode?.()
  if (rootNode && isShadowRoot(rootNode)) {
    let next: Node | null = child
    while (next) {
      if (parent === next) return true
      // @ts-ignore ShadowRoot has host
      next = next.parentNode || next.host
    }
  }
  const frameEl = child.ownerDocument?.defaultView?.frameElement
  if (frameEl && child.ownerDocument !== parent.ownerDocument) return contains(parent, frameEl)
  return false
}

export function getDocument(el: Element | Window | Node | Document | null | undefined) {
  if (isDocument(el)) return el
  if (isWindow(el)) return el.document
  return el?.ownerDocument ?? document
}

export function getDocumentElement(el: Element | Node | Window | Document | null | undefined): HTMLElement {
  return getDocument(el).documentElement
}

export function getWindow(el: Node | ShadowRoot | Document | null | undefined) {
  if (isShadowRoot(el)) return getWindow(el.host)
  if (isDocument(el)) return el.defaultView ?? window
  if (isHTMLElement(el)) return el.ownerDocument?.defaultView ?? window
  return window
}

export function getParentNode(node: Node): Node {
  if (getNodeName(node) === "html") return node
  const result =
    (node as any).assignedSlot || node.parentNode || (isShadowRoot(node) && node.host) || getDocumentElement(node)
  return isShadowRoot(result) ? result.host : result
}

export function getRootNode(node: Node): Document | ShadowRoot {
  let result: Node
  try {
    result = node.getRootNode({ composed: true })
    if (isDocument(result) || isShadowRoot(result)) return result
  } catch {}

  return node.ownerDocument ?? document
}

const WHITESPACE_RE = /\s+/g

const isHiddenText = (el: Element) => el.hasAttribute("hidden") || el.getAttribute("aria-hidden") === "true"

function getVisibleText(node: Node): string {
  let text = ""
  for (let child = node.firstChild; child; child = child.nextSibling) {
    if (child.nodeType === TEXT_NODE) text += child.nodeValue
    else if (isElement(child) && !isHiddenText(child)) text += getVisibleText(child)
  }
  return text
}

/**
 * The text a person reads on an element, for matching like typeahead: its `data-valuetext`, else its text without
 * hidden or `aria-hidden` parts, else its `aria-label`
 */
export function getElementText(el: Element): string {
  const valueText = (el as HTMLElement).dataset?.valuetext
  if (valueText) return valueText
  if (isHiddenText(el)) return ""
  const text = getVisibleText(el).replace(WHITESPACE_RE, " ").trim()
  return text || el.getAttribute("aria-label") || ""
}
