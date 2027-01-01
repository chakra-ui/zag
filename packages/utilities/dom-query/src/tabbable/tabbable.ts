import { escapeSelectorValue } from "../query"
import {
  contains,
  getParentElement,
  isEditableElement,
  isElement,
  isElementVisible,
  isHTMLElement,
  isInputElement,
} from "../node"

type IncludeContainerType = boolean | "if-empty"
export type GetShadowRootOption = boolean | ((node: HTMLElement) => ShadowRoot | boolean | undefined) | undefined

export interface TabbableOptions {
  includeContainer?: IncludeContainerType
  getShadowRoot?: GetShadowRootOption
}

const isFrame = (el: any): el is HTMLIFrameElement => isHTMLElement(el) && el.tagName === "IFRAME"

const NATURALLY_TABBABLE_REGEX = /^(audio|video|details)$/

function parseTabIndex(el: Element): number {
  const attr = el.getAttribute("tabindex")
  if (!attr) return NaN
  return parseInt(attr, 10)
}

const hasTabIndex = (el: Element) => !Number.isNaN(parseTabIndex(el))
const hasNegativeTabIndex = (el: Element) => parseTabIndex(el) < 0

function isRadioInput(element: HTMLElement): element is HTMLInputElement {
  return isInputElement(element) && element.type === "radio"
}

function isTabbableRadio(element: HTMLElement): boolean {
  if (!isRadioInput(element) || !element.name) return true
  if (element.checked) return true

  const selector = `input[type="radio"][name="${escapeSelectorValue(element.name)}"]`
  const scope = element.form ?? (element.getRootNode() as ParentNode)
  const group = Array.from(scope.querySelectorAll<HTMLInputElement>(selector)).filter(
    (radio) => radio.form === element.form && isFocusable(radio),
  )

  const checked = group.find((radio) => radio.checked)
  if (checked) return checked === element

  return group[0] === element
}

/**
 * Helper function to get the shadow root from an element based on the getShadowRoot option
 */
function getShadowRootForNode(element: HTMLElement, getShadowRoot?: GetShadowRootOption): ShadowRoot | null {
  if (!getShadowRoot) return null

  if (getShadowRoot === true) {
    return element.shadowRoot || null
  }

  const result = getShadowRoot(element)
  // If function returns true or a ShadowRoot, use it; otherwise try element.shadowRoot
  return (result === true ? element.shadowRoot : result) || null
}

/**
 * Helper function to traverse shadow DOMs and collect elements
 * Optimized with Map-based position tracking for O(1) lookups
 */
function collectElementsWithShadowDOM(
  elements: HTMLElement[],
  getShadowRoot: GetShadowRootOption,
  filterFn: (el: HTMLElement) => boolean,
): HTMLElement[] {
  const allElements = [...elements]
  const toProcess = [...elements]
  const processed = new Set<HTMLElement>()
  const positionMap = new Map<HTMLElement, number>()

  // Initialize position map
  elements.forEach((el, i) => positionMap.set(el, i))

  // Use index instead of shift() to avoid O(n) array reindexing
  let processIndex = 0

  while (processIndex < toProcess.length) {
    const element = toProcess[processIndex++]
    if (!element || processed.has(element)) continue
    processed.add(element)

    const shadowRoot = getShadowRootForNode(element, getShadowRoot)
    if (shadowRoot) {
      const shadowElements = Array.from(shadowRoot.querySelectorAll<HTMLElement>(focusableSelector)).filter(filterFn)

      // Add shadow elements in proper order (after the host element)
      const hostIndex = positionMap.get(element)
      if (hostIndex !== undefined) {
        const insertPosition = hostIndex + 1
        allElements.splice(insertPosition, 0, ...shadowElements)

        // Update position map for newly inserted elements
        shadowElements.forEach((el, i) => {
          positionMap.set(el, insertPosition + i)
        })

        // Update positions for elements that were shifted right
        for (let i = insertPosition + shadowElements.length; i < allElements.length; i++) {
          positionMap.set(allElements[i], i)
        }
      } else {
        const insertPosition = allElements.length
        allElements.push(...shadowElements)
        shadowElements.forEach((el, i) => {
          positionMap.set(el, insertPosition + i)
        })
      }

      // Add shadow elements to process queue for nested shadow roots
      toProcess.push(...shadowElements)
    }
  }

  return allElements
}

const focusableSelector =
  /*#__PURE__*/ "input:not([type='hidden']):not([disabled]), select:not([disabled]), " +
  "textarea:not([disabled]), a[href], button:not([disabled]), [tabindex], " +
  "iframe, object, embed, area[href], audio[controls], video[controls], " +
  "[contenteditable]:not([contenteditable='false']), details > summary:first-of-type"

export const getFocusables = (
  container: Pick<HTMLElement, "querySelectorAll"> | null,
  options: TabbableOptions = {},
) => {
  if (!container) return []
  const { includeContainer = false, getShadowRoot } = options
  const elements = Array.from(container.querySelectorAll<HTMLElement>(focusableSelector))

  const include = includeContainer == true || (includeContainer == "if-empty" && elements.length === 0)
  if (include && isHTMLElement(container) && isFocusable(container)) {
    elements.unshift(container)
  }

  // Build array in one pass, handling iframes without mutation
  const focusableElements: HTMLElement[] = []
  for (const element of elements) {
    if (!isFocusable(element)) continue
    if (isFrame(element) && element.contentDocument) {
      const frameBody = element.contentDocument.body
      focusableElements.push(...getFocusables(frameBody, { getShadowRoot }))
      continue
    }
    focusableElements.push(element)
  }

  // If getShadowRoot is enabled, traverse shadow DOMs
  if (getShadowRoot) {
    return collectElementsWithShadowDOM(focusableElements, getShadowRoot, isFocusable)
  }

  return focusableElements
}

export function isFocusable(element: HTMLElement | EventTarget | null): element is HTMLElement {
  if (!isHTMLElement(element) || element.closest("[inert]")) return false
  return element.matches(focusableSelector) && isElementVisible(element)
}

/** The element a pointer press on `target` would focus, stopping at `root` */
export function getFocusTarget(root: HTMLElement, target: HTMLElement | null): HTMLElement | null {
  let el = target
  while (el) {
    if (el === root || isFocusable(el)) return el
    el = (el as HTMLElement).parentElement
  }
  return null
}

export function getTabbables(container: HTMLElement | null, options: TabbableOptions = {}) {
  if (!container) return []
  const { includeContainer, getShadowRoot } = options
  const elements = Array.from(container.querySelectorAll<HTMLElement>(focusableSelector))

  if (includeContainer && isTabbable(container)) {
    elements.unshift(container)
  }

  // Build array in one pass, handling iframes without mutation
  const tabbableElements: HTMLElement[] = []
  for (const element of elements) {
    if (!isTabbable(element)) continue
    if (isFrame(element) && element.contentDocument) {
      const frameBody = element.contentDocument.body
      tabbableElements.push(...getTabbables(frameBody, { getShadowRoot }))
      continue
    }
    tabbableElements.push(element)
  }

  // If getShadowRoot is enabled, traverse shadow DOMs
  if (getShadowRoot) {
    const allElements = collectElementsWithShadowDOM(tabbableElements, getShadowRoot, isTabbable)

    if (!allElements.length && includeContainer) {
      return elements
    }

    return allElements
  }

  if (!tabbableElements.length && includeContainer) {
    return elements
  }

  return tabbableElements
}

export function isTabbable(el: HTMLElement | EventTarget | null): el is HTMLElement {
  if (isHTMLElement(el) && el.tabIndex > 0) return true
  if (!isFocusable(el) || hasNegativeTabIndex(el)) return false
  return isTabbableRadio(el)
}

/**
 * Whether `target` is, or sits inside, a tabbable element nested in `container` (e.g. a button in a list row),
 * so the container can leave the interaction to it. Crosses shadow roots.
 */
export function isInteractiveDescendant(container: HTMLElement | null, target: EventTarget | null): boolean {
  if (!container || !isElement(target)) return false
  // A target whose own handler removed it is no longer in the container
  if (target.isConnected && !contains(container, target)) return false
  let el: Element | null = target
  while (el && el !== container) {
    // Not `isTabbable`: once removed, an element is never visible
    if (el.matches(focusableSelector) && !hasNegativeTabIndex(el)) return true
    el = getParentElement(el)
  }
  return false
}

export function getFirstTabbable(container: HTMLElement | null, options: TabbableOptions = {}): HTMLElement | null {
  const [first] = getTabbables(container, options)
  return first || null
}

export function getTabbableEdges(
  container: HTMLElement | null,
  options: TabbableOptions = {},
): [HTMLElement, HTMLElement] | [null, null] {
  const elements = getTabbables(container, options)
  const first = elements[0] || null
  const last = elements[elements.length - 1] || null
  return [first, last]
}

export interface AdjacentTabbableOptions {
  exclude?: HTMLElement | null | undefined | Array<HTMLElement | null | undefined>
  backward?: boolean | undefined
  getShadowRoot?: GetShadowRootOption
}

/** The tabbable before or after `el`, skipping anything inside `exclude` */
export function getAdjacentTabbable(el: HTMLElement | null, options: AdjacentTabbableOptions = {}): HTMLElement | null {
  if (!el) return null
  const { exclude, backward, getShadowRoot } = options
  const tabbables = getTabbables(el.ownerDocument.body, { getShadowRoot })
  const index = tabbables.indexOf(el)
  if (index === -1) return null
  const excluded = Array.isArray(exclude) ? exclude : [exclude]
  const step = backward ? -1 : 1
  for (let i = index + step; i >= 0 && i < tabbables.length; i += step) {
    const el = tabbables[i]
    if (excluded.some((node) => contains(node, el))) continue
    // Outside an open modal
    if (el.closest("[aria-hidden=true]")) continue
    return el
  }
  return null
}

/**
 * The tabbable nearest to `el`, for when `el` can't take focus: the next one in its parent, else the previous, then
 * the same in each ancestor. Skips anything inside `exclude`
 */
export function getNearestTabbable(
  el: HTMLElement,
  options: Pick<AdjacentTabbableOptions, "exclude"> = {},
): HTMLElement | null {
  const { exclude } = options
  const excluded = [el, ...(Array.isArray(exclude) ? exclude : [exclude])]

  const isExcluded = (node: HTMLElement) => excluded.some((root) => contains(root, node))
  const isAfter = (node: HTMLElement) => !!(el.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING)

  for (let parent = el.parentElement; parent; parent = parent.parentElement) {
    const tabbables = getTabbables(parent).filter((node) => !isExcluded(node))
    const nearest = tabbables.find(isAfter) ?? tabbables.at(-1)
    if (nearest) return nearest
  }

  return null
}

/** Whether an event's target, or an ancestor of it, takes focus */
export function isComposedPathFocusable(composedPath: EventTarget[]) {
  for (const node of composedPath) {
    if (isHTMLElement(node) && isFocusable(node)) return true
  }
  return false
}

export function getTabIndex(node: HTMLElement | SVGElement) {
  if (node.tabIndex < 0) {
    if ((NATURALLY_TABBABLE_REGEX.test(node.localName) || isEditableElement(node)) && !hasTabIndex(node)) {
      return 0
    }
  }
  return node.tabIndex
}
