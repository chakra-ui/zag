import { getComputedStyle } from "../style"
import { addDomEvent, addGlobalEvent } from "../event"
import { globalStore } from "../global-store"
import { getDocument, getWindow } from "../node"
import { createSharedMutationObserver } from "../observe"
import { AnimationFrame } from "../raf"
import { observeValue } from "./observe-value"

const attributeObserver = /* @__PURE__ */ createSharedMutationObserver({ attributeFilter: ["placeholder"] })

const GHOST_ATTR = "data-autoresize-ghost"

const BASE_RULE = `[${GHOST_ATTR}]{display:inline-block;height:0;overflow:hidden;position:absolute;top:0;left:0;visibility:hidden;white-space:pre;pointer-events:none}`

const BOX_PROPS = ["box-sizing", "border-left-width", "border-right-width", "padding-left", "padding-right"]

// Text metrics the ghost copies so its width matches the input's
const TEXT_PROPS = [
  "font-family",
  "font-feature-settings",
  "font-kerning",
  "font-size",
  "font-stretch",
  "font-style",
  "font-variant",
  "font-variation-settings",
  "font-weight",
  "letter-spacing",
  "text-indent",
  "text-transform",
  "word-spacing",
]

// shared, so two copies of this module don't hand out the same ghost id
const shared = globalStore("autoresize-ghost@1", () => ({ sheets: new WeakMap<Document, CSSStyleSheet>(), id: 0 }))

// One sheet per document, adopted so no <style> lands in the DOM where supported
function getSheet(doc: Document): CSSStyleSheet {
  let sheet = shared.sheets.get(doc)
  if (sheet) return sheet
  const win = getWindow(doc)
  if ("adoptedStyleSheets" in doc && win.CSSStyleSheet && "replaceSync" in win.CSSStyleSheet.prototype) {
    sheet = new win.CSSStyleSheet()
    doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheet]
  } else {
    const style = doc.createElement("style")
    doc.head.append(style)
    sheet = style.sheet!
  }
  sheet.insertRule(BASE_RULE)
  shared.sheets.set(doc, sheet)
  return sheet
}

const copyStyles = (style: CSSStyleDeclaration, props: string[]) =>
  props.map((prop) => `${prop}:${style.getPropertyValue(prop)}`).join(";")

function getGhostStyles(input: HTMLInputElement) {
  const boxStyle = getComputedStyle(input)
  // `::placeholder` can have its own font
  const textStyle = input.value ? boxStyle : getWindow(input).getComputedStyle(input, "::placeholder")
  // border widths only apply with a border style
  return `${copyStyles(boxStyle, BOX_PROPS)};${copyStyles(textStyle, TEXT_PROPS)};border-style:solid`
}

function getGhostText(input: HTMLInputElement) {
  const { type, value, placeholder } = input
  // never copy a password into the page
  if (type === "password" && value) return "•".repeat(value.length)
  return value || placeholder
}

export function autoResizeInput(input: HTMLInputElement | null) {
  if (!input) return

  const doc = getDocument(input)
  const sheet = getSheet(doc)
  const id = String(++shared.id)

  const ghost = doc.createElement("div")
  ghost.setAttribute(GHOST_ATTR, id)
  doc.body.appendChild(ghost)

  const index = sheet.insertRule(`[${GHOST_ATTR}="${id}"]{}`, sheet.cssRules.length)
  const rule = sheet.cssRules[index] as CSSStyleRule
  const frame = AnimationFrame.create()
  let ghostStyles = ""

  const resize = () => {
    frame.request(() => {
      // re-read: the input's font can change after setup
      const next = getGhostStyles(input)
      if (next !== ghostStyles) rule.style.cssText = ghostStyles = next
      ghost.textContent = getGhostText(input)
      input.style.setProperty("width", getComputedStyle(ghost).width)
    })
  }

  resize()

  const cleanups = [
    observeValue(input, resize),
    addDomEvent(input, "input", resize),
    addDomEvent(input, "change", resize),
    addDomEvent(input.form, "reset", resize),
    doc.fonts ? addGlobalEvent(doc.fonts, "loadingdone", resize) : undefined,
    attributeObserver.observe(input, () => resize()),
  ]

  return () => {
    frame.cancel()
    cleanups.forEach((fn) => fn?.())
    ghost.remove()
    const ruleIndex = Array.prototype.indexOf.call(sheet.cssRules, rule)
    if (ruleIndex !== -1) sheet.deleteRule(ruleIndex)
  }
}
