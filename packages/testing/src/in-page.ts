import type { ElementSnapshot, RootFilter, SerializedTextMatch } from "./types"

export type InPageQuery =
  | { op: "serialize" }
  | { op: "pickByText"; match: SerializedTextMatch }
  | { op: "matchRoots"; filter: SerializedRootFilter }

export interface SerializedRootFilter {
  testId?: string | undefined
  label?: SerializedTextMatch | undefined
  text?: SerializedTextMatch | undefined
}

/**
 * Everything the drivers read from the DOM. One self-contained function: Playwright sends its source to the page with
 * `evaluateAll`, so it can't use imports or anything outside its body. The DOM driver calls it directly, so both
 * drivers read elements the same way.
 *
 * Follows Playwright and Testing Library where they agree:
 * - Text is normalized (whitespace collapsed, trimmed) and skips `script`, `style`, `noscript` and `template`; it
 *   reads open shadow roots and slotted content
 * - Labels are accessible names (WAI-ARIA accname): `aria-labelledby` first, then `aria-label`, native labels, then
 *   content for roles named from content, then `title`
 * - Visible means rendered, not `visibility: hidden`, and a non-empty box; opacity doesn't count
 * - `checked` and `disabled` read ARIA as well as native state
 */
export function runInPage(elements: Element[], query: InPageQuery): unknown {
  // Text

  const normalize = (value: string | null | undefined) => (value || "").replace(/\s+/g, " ").trim()

  const SKIPPED_TAGS = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"])

  const childNodesOf = (node: Node): Node[] => {
    const el = node as Element
    if (el.shadowRoot) return Array.from(el.shadowRoot.childNodes)
    if (el.tagName === "SLOT") {
      const assigned = (el as HTMLSlotElement).assignedNodes({ flatten: true })
      if (assigned.length > 0) return assigned
    }
    return Array.from(node.childNodes)
  }

  const rawTextOf = (node: Node): string => {
    if (node.nodeType === 3) return node.nodeValue || ""
    if (node.nodeType !== 1 && node.nodeType !== 11) return ""
    if (node.nodeType === 1 && SKIPPED_TAGS.has((node as Element).tagName)) return ""
    return childNodesOf(node).map(rawTextOf).join("")
  }

  const textOf = (el: Element) => normalize(rawTextOf(el))

  const compile = (match: SerializedTextMatch) => {
    if (match.kind === "regexp") {
      const regexp = new RegExp(match.source, match.flags.replace("g", ""))
      return { exact: (text: string) => regexp.test(text), loose: null }
    }
    const value = normalize(match.value)
    const lower = value.toLowerCase()
    return {
      exact: (text: string) => text === value,
      loose: match.exact ? null : (text: string) => text.toLowerCase().includes(lower),
    }
  }

  // Tree walking that crosses shadow boundaries

  const parentOf = (node: Node): Element | null => {
    const parent = node.parentNode
    if (!parent) return null
    if (parent.nodeType === 11) return ((parent as ShadowRoot).host as Element | undefined) ?? null
    return parent.nodeType === 1 ? (parent as Element) : null
  }

  const getById = (from: Element, id: string) => {
    const root = from.getRootNode() as Document | ShadowRoot
    return root.getElementById?.(id) ?? from.ownerDocument.getElementById(id)
  }

  const styleOf = (el: Element, pseudo?: string) => el.ownerDocument.defaultView?.getComputedStyle(el, pseudo)

  // Simulated DOMs have no layout: every box is empty, so skip the size check there
  const hasLayout = typeof navigator === "undefined" ? false : !/jsdom|happy-?dom/i.test(navigator.userAgent || "")

  // Visibility, like Playwright's: rendered, not `visibility: hidden`, and a non-empty box

  const isRenderedAncestry = (el: Element) => {
    const anyEl = el as any
    if (hasLayout && typeof anyEl.checkVisibility === "function") return !!anyEl.checkVisibility()
    for (let node: Element | null = el; node; node = parentOf(node)) {
      if (node.hasAttribute("hidden")) return false
      if (styleOf(node)?.display === "none") return false
    }
    return true
  }

  const isVisible = (el: Element): boolean => {
    if (!el.isConnected) return false
    const style = styleOf(el)
    if (style?.display === "contents") {
      return childNodesOf(el).some((child) => (child.nodeType === 1 ? isVisible(child as Element) : false))
    }
    if (!isRenderedAncestry(el)) return false
    if (style && style.visibility !== "visible" && style.visibility !== "") return false
    if (!hasLayout) return true
    const rect = el.getBoundingClientRect()
    return rect.width > 0 && rect.height > 0
  }

  // Hidden from assistive technology: what accessible names skip

  const isInaccessible = (el: Element) => {
    for (let node: Element | null = el; node; node = parentOf(node)) {
      if (node.hasAttribute("hidden") || node.getAttribute("aria-hidden") === "true") return true
      const style = styleOf(node)
      if (style?.display === "none") return true
      if (node === el && style && style.visibility === "hidden") return true
    }
    return false
  }

  // Roles

  const implicitRole = (el: Element): string => {
    const tag = el.tagName
    if (tag === "BUTTON" || tag === "SUMMARY") return "button"
    if ((tag === "A" || tag === "AREA") && el.hasAttribute("href")) return "link"
    if (/^H[1-6]$/.test(tag)) return "heading"
    if (tag === "OPTION") return "option"
    if (tag === "TD") return "cell"
    if (tag === "TH") return "columnheader"
    if (tag === "TEXTAREA") return "textbox"
    if (tag === "SELECT") return (el as HTMLSelectElement).multiple ? "listbox" : "combobox"
    if (tag === "INPUT") {
      const type = ((el as HTMLInputElement).type || "text").toLowerCase()
      if (type === "checkbox") return "checkbox"
      if (type === "radio") return "radio"
      if (type === "range") return "slider"
      if (type === "number") return "spinbutton"
      if (type === "button" || type === "submit" || type === "reset" || type === "image") return "button"
      return "textbox"
    }
    return ""
  }

  const roleOf = (el: Element) => normalize(el.getAttribute("role")).split(" ")[0] || implicitRole(el)

  const NAME_FROM_CONTENT = new Set([
    "button",
    "cell",
    "checkbox",
    "columnheader",
    "gridcell",
    "heading",
    "link",
    "menuitem",
    "menuitemcheckbox",
    "menuitemradio",
    "option",
    "radio",
    "row",
    "rowheader",
    "switch",
    "tab",
    "tooltip",
    "treeitem",
  ])

  // Accessible name (WAI-ARIA accname 1.2), the parts a component test meets

  interface NameContext {
    visited: Set<Element>
    /** Inside an `aria-labelledby` reference, which may name hidden elements */
    inLabelledBy: boolean
    /** Collecting a descendant's text for an ancestor's name */
    inTraversal: boolean
  }

  // jsdom has no pseudo-element styles, and logs an error each time it's asked for them
  const hasPseudoStyles = typeof navigator === "undefined" || !/jsdom/i.test(navigator.userAgent || "")

  const pseudoText = (el: Element, pseudo: "::before" | "::after") => {
    if (!hasPseudoStyles) return ""
    const content = styleOf(el, pseudo)?.content
    if (!content || content === "none" || content === "normal") return ""
    const quoted = content.match(/^["'](.*)["']$/)
    return quoted ? quoted[1] : ""
  }

  const embeddedValue = (el: Element, role: string): string | null => {
    if (role === "textbox") return (el as HTMLInputElement).value ?? textOf(el)
    if (role === "combobox" || role === "listbox") {
      if (el.tagName === "SELECT") {
        return Array.from((el as HTMLSelectElement).selectedOptions)
          .map((option) => textOf(option))
          .join(" ")
      }
      const selected = el.querySelector("[aria-selected=true]")
      return selected ? textOf(selected) : ((el as HTMLInputElement).value ?? "")
    }
    if (role === "slider" || role === "spinbutton" || role === "scrollbar" || role === "progressbar") {
      return (
        el.getAttribute("aria-valuetext") ?? el.getAttribute("aria-valuenow") ?? (el as HTMLInputElement).value ?? ""
      )
    }
    return null
  }

  const nativeName = (el: Element, context: NameContext): string => {
    const tag = el.tagName
    const labelsOf = (control: Element) => {
      const labels = (control as HTMLInputElement).labels
      if (!labels || labels.length === 0) return ""
      return Array.from(labels)
        .map((label) => computeName(label, { ...context, inTraversal: true }))
        .join(" ")
    }

    if (tag === "INPUT") {
      const input = el as HTMLInputElement
      const type = (input.type || "text").toLowerCase()
      if (type === "button" || type === "submit" || type === "reset") {
        return input.value || (type === "submit" ? "Submit" : type === "reset" ? "Reset" : "")
      }
      if (type === "image") return input.alt || labelsOf(el) || "Submit"
      return labelsOf(el)
    }
    if (tag === "SELECT" || tag === "TEXTAREA" || tag === "METER" || tag === "PROGRESS" || tag === "OUTPUT") {
      return labelsOf(el)
    }
    if (tag === "BUTTON") return labelsOf(el)
    if (tag === "IMG" || tag === "AREA") return el.getAttribute("alt") || ""
    if (tag === "FIELDSET") {
      const legend = Array.from(el.children).find((child) => child.tagName === "LEGEND")
      return legend ? computeName(legend, { ...context, inTraversal: true }) : ""
    }
    if (tag === "FIGURE") {
      const caption = Array.from(el.children).find((child) => child.tagName === "FIGCAPTION")
      return caption ? computeName(caption, { ...context, inTraversal: true }) : ""
    }
    if (tag === "TABLE") {
      const caption = (el as HTMLTableElement).caption
      return caption ? computeName(caption, { ...context, inTraversal: true }) : ""
    }
    return ""
  }

  const contentName = (el: Element, context: NameContext): string => {
    const parts: string[] = [pseudoText(el, "::before")]
    for (const child of childNodesOf(el)) {
      if (child.nodeType === 3) {
        parts.push(child.nodeValue || "")
        continue
      }
      if (child.nodeType !== 1) continue
      const childEl = child as Element
      if (SKIPPED_TAGS.has(childEl.tagName)) continue
      const name = computeName(childEl, { ...context, inTraversal: true })
      // Block-level children read as separate words
      const display = styleOf(childEl)?.display || "inline"
      parts.push(display.startsWith("inline") || display === "contents" ? name : ` ${name} `)
    }
    parts.push(pseudoText(el, "::after"))
    return normalize(parts.join(""))
  }

  const computeName = (el: Element, context: NameContext): string => {
    if (context.visited.has(el)) return ""
    context.visited.add(el)

    // 2A: hidden content is skipped, unless an aria-labelledby reference points into it
    if (!context.inLabelledBy && isInaccessible(el)) return ""

    // 2B: aria-labelledby wins, without following references inside references
    if (!context.inLabelledBy) {
      const ids = normalize(el.getAttribute("aria-labelledby")).split(" ").filter(Boolean)
      const name = normalize(
        ids
          .map((id) => getById(el, id))
          .filter((ref): ref is HTMLElement => !!ref)
          .map((ref) => computeName(ref, { visited: context.visited, inLabelledBy: true, inTraversal: true }))
          .join(" "),
      )
      if (name) return name
    }

    const role = roleOf(el)

    // 2C: a control inside another element's label contributes its value
    if (context.inTraversal) {
      const value = embeddedValue(el, role)
      if (value != null) return normalize(value)
    }

    // 2D: aria-label
    const ariaLabel = normalize(el.getAttribute("aria-label"))
    if (ariaLabel) return ariaLabel

    // 2E: native labelling (label elements, alt, legend, caption)
    if (role !== "presentation" && role !== "none") {
      const name = normalize(nativeName(el, context))
      if (name) return name
    }

    // 2F: name from content, for roles that allow it and for descendants being collected
    if (context.inTraversal || NAME_FROM_CONTENT.has(role)) {
      const name = contentName(el, context)
      if (name) return name
    }

    // 2I: tooltip, then placeholder
    return normalize(el.getAttribute("title")) || normalize(el.getAttribute("placeholder"))
  }

  const accessibleName = (el: Element) =>
    computeName(el, { visited: new Set(), inLabelledBy: false, inTraversal: false })

  // Elements whose name comes from a label rather than their own content: what `label` filters match
  const explicitLabelName = (el: Element) => {
    const labelled =
      el.hasAttribute("aria-labelledby") ||
      el.hasAttribute("aria-label") ||
      ((el as HTMLInputElement).labels?.length ?? 0) > 0
    return labelled ? accessibleName(el) : ""
  }

  // State

  const deepActiveElement = (): Element | null => {
    const doc = elements[0]?.ownerDocument
    let active = doc ? doc.activeElement : null
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement
    return active
  }

  const CHECKABLE_ROLES = new Set(["checkbox", "menuitemcheckbox", "menuitemradio", "radio", "switch", "treeitem"])

  const checkedOf = (el: Element): boolean | "mixed" | null => {
    if (el.tagName === "INPUT") {
      const input = el as HTMLInputElement
      if (input.type === "checkbox" || input.type === "radio") {
        if (input.indeterminate) return "mixed"
        return input.checked
      }
    }
    const ariaChecked = el.getAttribute("aria-checked")
    if (ariaChecked === "mixed") return "mixed"
    if (ariaChecked === "true") return true
    if (ariaChecked === "false" || CHECKABLE_ROLES.has(roleOf(el))) return false
    return null
  }

  const disabledOf = (el: Element) => {
    if (el.matches(":disabled")) return true
    for (let node: Element | null = el; node; node = parentOf(node)) {
      if (node.getAttribute("aria-disabled") === "true") return true
    }
    return false
  }

  // Tiered matching: an exact match wins; a loose one counts only when nothing matches exactly

  const tiered = (indexes: number[], tiers: Array<(index: number) => boolean>) => {
    for (const tier of tiers) {
      const matches = indexes.filter(tier)
      if (matches.length > 0) return matches
    }
    return []
  }

  const all = elements.map((_, index) => index)

  if (query.op === "serialize") {
    const active = deepActiveElement()
    const activeChain = new Set<Element>()
    for (let node = active; node; node = parentOf(node)) activeChain.add(node)

    // jsdom's selector engine may not know `:focus-visible`
    const matchesFocusVisible = (el: Element) => {
      try {
        return el.matches(":focus-visible")
      } catch {
        return false
      }
    }

    const selectionOf = (el: Element) => {
      if (el.tagName !== "INPUT" && el.tagName !== "TEXTAREA") return null
      const field = el as HTMLInputElement
      // Inputs like checkboxes have no text selection
      if (field.selectionStart == null || field.selectionEnd == null) return null
      return { start: field.selectionStart, end: field.selectionEnd }
    }

    return elements.map((el): ElementSnapshot => {
      const attrs: Record<string, string> = {}
      for (const attr of Array.from(el.attributes)) attrs[attr.name] = attr.value
      const isField = el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT"
      const select = el.tagName === "SELECT" ? (el as HTMLSelectElement) : null
      return {
        tag: el.tagName.toLowerCase(),
        role: roleOf(el) || null,
        name: accessibleName(el),
        attrs,
        text: textOf(el),
        visible: isVisible(el),
        focused: el === active,
        focusWithin: activeChain.has(el),
        focusVisible: el === active && matchesFocusVisible(el),
        checked: checkedOf(el),
        value: isField ? (el as HTMLInputElement).value : null,
        disabled: disabledOf(el),
        selectedValues:
          select && select.options.length > 0 ? Array.from(select.selectedOptions).map((option) => option.value) : null,
        selection: selectionOf(el),
        scroll: {
          top: el.scrollTop,
          left: el.scrollLeft,
          maxTop: el.scrollHeight - el.clientHeight,
          maxLeft: el.scrollWidth - el.clientWidth,
        },
      }
    })
  }

  if (query.op === "pickByText") {
    const { exact, loose } = compile(query.match)
    const texts = elements.map(textOf)
    // An item's text part, next to an indicator or a description
    const innerExact = (index: number) =>
      Array.from(elements[index].querySelectorAll("*")).some((node) => exact(textOf(node)))
    return tiered(all, [
      (index) => exact(texts[index]),
      ...(query.match.kind === "string" ? [innerExact] : []),
      ...(loose ? [(index: number) => loose(texts[index])] : []),
    ])
  }

  // matchRoots: each filter narrows the candidates, exact matches before loose ones
  const { filter } = query
  let candidates = all

  if (filter.testId) {
    const testId = filter.testId
    candidates = candidates.filter((index) => {
      const el = elements[index]
      return el.getAttribute("data-testid") === testId || !!el.querySelector(`[data-testid="${CSS.escape(testId)}"]`)
    })
  }

  if (filter.text) {
    const { exact, loose } = compile(filter.text)
    const texts = new Map(candidates.map((index) => [index, textOf(elements[index])]))
    candidates = tiered(candidates, [
      (index) => exact(texts.get(index)!),
      ...(loose ? [(index: number) => loose(texts.get(index)!)] : []),
    ])
  }

  if (filter.label) {
    const { exact, loose } = compile(filter.label)
    const names = new Map(
      candidates.map((index) => {
        const el = elements[index]
        const labelled = [el, ...Array.from(el.querySelectorAll("*"))].map(explicitLabelName).filter(Boolean)
        return [index, labelled]
      }),
    )
    candidates = tiered(candidates, [
      (index) => names.get(index)!.some(exact),
      ...(loose ? [(index: number) => names.get(index)!.some(loose)] : []),
    ])
  }

  return candidates
}

// Typed entry points for the DOM driver

export function serializeElements(elements: Element[]) {
  return runInPage(elements, { op: "serialize" }) as ElementSnapshot[]
}

/** Indexes of the elements matching the text, best tier only: more than one means the text is ambiguous */
export function pickByText(elements: Element[], match: SerializedTextMatch) {
  return runInPage(elements, { op: "pickByText", match }) as number[]
}

/** Indexes of the candidate roots matching the filter, best tier only */
export function matchRoots(elements: Element[], filter: SerializedRootFilter) {
  return runInPage(elements, { op: "matchRoots", filter }) as number[]
}

export type { RootFilter }

/** Waits for the animations on the element and inside it. jsdom has none */
export async function finishAnimations(el: Element) {
  const animations = el.getAnimations?.({ subtree: true }) ?? []
  await Promise.allSettled(animations.map((animation) => animation.finished))
}
