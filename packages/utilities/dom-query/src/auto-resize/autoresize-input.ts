import { getComputedStyle } from "../computed-style"
import { addDomEvent } from "../event"
import { globalStore } from "../global-store"
import { getDocument, getWindow } from "../node"
import { AnimationFrame } from "../raf"

const GHOST_ATTR = "data-autoresize-ghost"

const BASE_RULE = `[${GHOST_ATTR}]{display:inline-block;height:0;overflow:hidden;position:absolute;top:0;left:0;visibility:hidden;white-space:pre;pointer-events:none}`

// Text metrics the ghost copies so its width matches the input's
const TEXT_PROPS = [
  "box-sizing",
  "border-left-width",
  "border-right-width",
  "font-family",
  "font-feature-settings",
  "font-kerning",
  "font-size",
  "font-stretch",
  "font-style",
  "font-variant",
  "font-weight",
  "letter-spacing",
  "padding-left",
  "padding-right",
  "text-indent",
  "text-transform",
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

function getTextStyles(el: HTMLElement) {
  const style = getComputedStyle(el)
  // border widths only apply with a border style
  return TEXT_PROPS.map((prop) => `${prop}:${style.getPropertyValue(prop)}`).join(";") + ";border-style:solid"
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
  let textStyles = ""

  const resize = () => {
    frame.request(() => {
      // re-read: the input's font can change after setup
      const next = getTextStyles(input)
      if (next !== textStyles) rule.style.cssText = textStyles = next
      ghost.textContent = input.value
      input.style.setProperty("width", getComputedStyle(ghost).width)
    })
  }

  resize()

  const cleanups = [addDomEvent(input, "input", resize), addDomEvent(input, "change", resize)]

  return () => {
    frame.cancel()
    cleanups.forEach((fn) => fn())
    ghost.remove()
    const ruleIndex = Array.prototype.indexOf.call(sheet.cssRules, rule)
    if (ruleIndex !== -1) sheet.deleteRule(ruleIndex)
  }
}
