import { describe, expect, test } from "vitest"
import { transformV2 } from "../src"

const run = (code: string, file = "file.tsx") => transformV2(code, file)
const out = (code: string, file?: string) => run(code, file).code
const messages = (code: string, file?: string) => run(code, file).notes.map((n) => n.message)

describe("selectors", () => {
  test("reports tags-input clearValue called with an argument", () => {
    const code = `import * as tagsInput from "@zag-js/tags-input"\napi.clearValue(id)`
    expect(messages(code).some((m) => m.includes("tags-input: `api.clearValue(id)`"))).toBe(true)
  })

  test("reports camelCase validity reasons in tags-input files", () => {
    const code = `import * as tagsInput from "@zag-js/tags-input"\nif (details.reason === "invalidTag") {}`
    expect(messages(code).some((m) => m.includes("`invalid-tag`"))).toBe(true)
  })

  test("leaves validity names alone outside tags-input and number-input files", () => {
    const code = `import * as field from "@zag-js/field"\napi.getErrorTextProps({ match: "rangeOverflow" })`
    expect(messages(code).some((m) => m.includes("range-overflow"))).toBe(false)
  })

  test("merges scope and part in CSS", () => {
    expect(out(`[data-scope="dialog"][data-part="trigger"] { color: red }`, "a.css")).toBe(
      `[data-dialog-trigger] { color: red }`,
    )
  })

  test("handles reversed order, single quotes, no quotes and extra attributes", () => {
    const css = [
      `[data-part='item'][data-scope='menu'] {}`,
      `[data-scope=accordion][data-part=item-trigger]:hover {}`,
      `[data-scope="menu"][data-part="item"][data-highlighted] {}`,
    ].join("\n")
    expect(out(css, "a.css")).toBe(
      [`[data-menu-item] {}`, `[data-accordion-item-trigger]:hover {}`, `[data-menu-item][data-highlighted] {}`].join(
        "\n",
      ),
    )
  })

  test("keeps the last letter of unquoted values ending in s or i", () => {
    expect(out(`[data-scope=tabs][data-part=trigger]:focus {}`, "a.css")).toBe(`[data-tabs-trigger]:focus {}`)
    expect(out(`[data-scope=steps][data-part=progress] {}`, "a.css")).toBe(`[data-steps-progress] {}`)
    expect(out(`[data-scope="menu"][data-part="item" i] {}`, "a.css")).toBe(`[data-menu-item] {}`)
  })

  test("keeps descendant combinators apart", () => {
    const css = `[data-scope="menu"] [data-part="item"] {}`
    const result = run(css, "a.css")
    expect(result.code).toBe(css)
    expect(result.notes).toHaveLength(2)
  })

  test("rewrites selectors inside JS strings, including escaped quotes", () => {
    expect(out(`document.querySelector('[data-scope="dialog"][data-part="content"]')`, "a.ts")).toBe(
      `document.querySelector('[data-dialog-content]')`,
    )
    expect(out(`page.locator("[data-scope=\\"menu\\"][data-part=\\"item\\"]")`, "a.ts")).toBe(
      `page.locator("[data-menu-item]")`,
    )
  })

  test("rewrites Tailwind variants", () => {
    expect(out(`<div className="data-[scope=menu]:data-[part=item]:bg-red-500" />`)).toBe(
      `<div className="data-[menu-item]:bg-red-500" />`,
    )
    expect(out(`<div class="data-[part=item]:data-[scope=menu]:p-2" />`, "a.html")).toBe(
      `<div class="data-[menu-item]:p-2" />`,
    )
  })

  test("renames parts that changed name", () => {
    expect(out(`[data-scope="pagination"][data-part="prev-trigger"] {}`, "a.css")).toBe(
      `[data-pagination-previous-trigger] {}`,
    )
    expect(out(`[data-scope="carousel"][data-part="item-group"] {}`, "a.css")).toBe(`[data-carousel-viewport] {}`)
    expect(
      out(
        [
          `[data-scope="tree-view"][data-part="branch-control"] {}`,
          `[data-scope="tree-view"][data-part="item"] {}`,
          `[data-scope="tree-view"][data-part="item-text"] {}`,
          `[data-scope="tree-view"][data-part="branch-content"] {}`,
        ].join("\n"),
        "a.css",
      ),
    ).toBe(
      [
        `[data-tree-view-node] {}`,
        `[data-tree-view-node] {}`,
        `[data-tree-view-node-text] {}`,
        `[data-tree-view-node-group-content] {}`,
      ].join("\n"),
    )
  })

  test("rewrites toggle state and indicator ssr attributes", () => {
    expect(
      out(
        [
          `[data-scope="toggle-group"][data-part="item"][data-state="on"] {}`,
          `[data-scope="toggle-group"][data-part="item"][data-state=off] {}`,
          `[data-scope="tabs"][data-part="trigger"][data-ssr] {}`,
        ].join("\n"),
        "a.css",
      ),
    ).toBe(
      [
        `[data-toggle-group-item][data-pressed] {}`,
        `[data-toggle-group-item]:not([data-pressed]) {}`,
        `[data-tabs-trigger][data-indicator-pending] {}`,
      ].join("\n"),
    )
  })

  test("renames handle position attributes", () => {
    expect(
      out(
        [
          `[data-scope="floating-panel"][data-part="resize-trigger"][data-axis="n"] {}`,
          `[data-scope="image-cropper"][data-part="handle"][data-position="nw"] {}`,
        ].join("\n"),
        "a.css",
      ),
    ).toBe(
      [
        `[data-floating-panel-resize-trigger][data-placement="n"] {}`,
        `[data-image-cropper-handle][data-placement="nw"] {}`,
      ].join("\n"),
    )
  })

  test("leaves unrelated data-state and array indexing alone", () => {
    const code = `const x = a[0][1]; const s = "[data-state=open]"`
    expect(out(code, "a.ts")).toBe(code)
  })

  test("flags a lone data-part", () => {
    expect(messages(`[data-part="item"] {}`, "a.css")[0]).toMatch(/no matching data-scope/)
  })

  test("namespaces the thumb and corner size variables in scroll-area styles", () => {
    expect(
      out(
        `[data-scope="scroll-area"][data-part="thumb"] { height: var(--thumb-height); margin: var(--corner-width) }`,
        "a.css",
      ),
    ).toBe(
      `[data-scroll-area-thumb] { height: var(--scroll-area-thumb-height); margin: var(--scroll-area-corner-width) }`,
    )
  })

  test("leaves --thumb-height alone outside scroll-area styles", () => {
    expect(out(`[data-slider-thumb] { height: var(--thumb-height) }`, "a.css")).toBe(
      `[data-slider-thumb] { height: var(--thumb-height) }`,
    )
  })

  test("renames --percent in steps styles", () => {
    expect(out(`[data-scope="steps"][data-part="progress"] { width: var(--percent) }`, "a.css")).toBe(
      `[data-steps-progress] { width: var(--steps-percent) }`,
    )
  })
})

describe("machine props", () => {
  test("migrates focus opt-outs without touching other components", () => {
    const code = `
import * as popover from "@zag-js/popover"
import * as dialog from "@zag-js/dialog"
import * as colorPicker from "@zag-js/color-picker"
import * as menu from "@zag-js/menu"
useMachine(popover.machine, { autoFocus: false, restoreFocus: false })
useMachine(dialog.machine, { restoreFocus: false })
useMachine(colorPicker.machine, { openAutoFocus: false })
useMachine(menu.machine, { restoreFocus: false })
const input = <input autoFocus />
`
    const result = run(code)
    expect(result.code).toBe(
      code
        .replace("{ autoFocus: false, restoreFocus: false }", "{ initialFocusEl: false, finalFocusEl: false }")
        .replace("{ restoreFocus: false }", "{ finalFocusEl: false }")
        .replace("{ openAutoFocus: false }", "{ initialFocusEl: false }"),
    )
    expect(result.notes).toEqual([])
    expect(run(result.code).changes).toBe(0)
  })

  test("removes explicit Popover focus defaults and keeps existing targets", () => {
    const code = `
import { machine as popoverMachine, type Props as PopoverProps } from "@zag-js/popover"
useMachine(popoverMachine, { autoFocus: true, restoreFocus: true })
const props: PopoverProps = { finalFocusEl: () => trigger, autoFocus: true, restoreFocus: true }
`
    const result = run(code)
    expect(result.code).toMatch(/useMachine\(popoverMachine, \{\s*\}\)/)
    expect(result.code).toContain("const props: PopoverProps = { finalFocusEl: () => trigger }")
    expect(result.notes).toEqual([])
  })

  test("migrates dynamic Popover focus flags in SFC scripts", () => {
    const code = `<script setup lang="ts">
import * as popover from "@zag-js/popover"
useMachine(popover.machine, () => ({ autoFocus, "restoreFocus": shouldRestore() }))
</script>`
    const result = run(code, "Popover.vue")
    expect(result.code).toContain(
      "initialFocusEl: (autoFocus) === false ? false : undefined, finalFocusEl: (shouldRestore()) === false ? false : undefined",
    )
    expect(result.notes).toEqual([])
  })

  test("reports Popover focus props when a spread or existing target makes the rewrite ambiguous", () => {
    const code = `
import * as popover from "@zag-js/popover"
useMachine(popover.machine, { autoFocus: false, initialFocusEl: () => input })
useMachine(popover.machine, { restoreFocus: shouldRestore(), finalFocusEl: () => trigger })
useMachine(popover.machine, { ...options, restoreFocus: true })
`
    const result = run(code)
    expect(result.code).toBe(code)
    expect(result.notes.map((note) => [note.line, note.message])).toEqual([
      [3, expect.stringContaining("merge `autoFocus` into `initialFocusEl`")],
      [4, expect.stringContaining("merge `restoreFocus` into `finalFocusEl`")],
      [5, expect.stringContaining("merge `restoreFocus` into `finalFocusEl`")],
    ])
  })

  test("renames the carousel item group to viewport", () => {
    const code = `
import * as carousel from "@zag-js/carousel"
const api = carousel.connect(service, normalizeProps)
useMachine(carousel.machine, { ids: { itemGroup: "slides" } })
const el = <div {...api.getItemGroupProps()} />
`
    const result = out(code)
    expect(result).toContain(`api.getViewportProps()`)
    expect(result).toContain(`ids: { viewport: "slides" }`)
  })

  test("keeps getItemGroupProps on a menu api", () => {
    const code = `
import * as menu from "@zag-js/menu"
const api = menu.connect(service, normalizeProps)
const el = <div {...api.getItemGroupProps({ id: "g" })} />
`
    expect(out(code)).toContain(`api.getItemGroupProps({ id: "g" })`)
  })

  test("renames carousel props in useMachine", () => {
    const code = `
import * as carousel from "@zag-js/carousel"
const service = useMachine(carousel.machine, { id: "1", slideCount: 5, autoplay: true })
`
    expect(out(code)).toContain(`{ id: "1", count: 5, autoPlay: true }`)
  })

  test("flips marquee paused props to playing", () => {
    const code = `
import * as marquee from "@zag-js/marquee"
useMachine(marquee.machine, { paused, defaultPaused: true })
useMachine(marquee.machine, { paused: state.paused })
useMachine(marquee.machine, { paused: a && b })
`
    const result = out(code)
    expect(result).toContain(`{ playing: !paused, defaultPlaying: false }`)
    expect(result).toContain(`{ playing: !state.paused }`)
    expect(result).toContain(`{ playing: !(a && b) }`)
  })

  test("reports marquee onPauseChange", () => {
    const code = `
import * as marquee from "@zag-js/marquee"
useMachine(marquee.machine, { onPauseChange: (details) => setPaused(details.paused) })
`
    const notes = run(code).notes.map((n) => n.message)
    expect(notes.some((m) => m.includes("`onPauseChange` is now `onPlayingChange`"))).toBe(true)
  })

  test("renames date picker and date input props", () => {
    const code = `
import * as datePicker from "@zag-js/date-picker"
import * as dateInput from "@zag-js/date-input"
useMachine(datePicker.machine, { isDateUnavailable: (date) => isWeekend(date, "en-US"), outsideDaySelectable: true })
useMachine(dateInput.machine, { isDateUnavailable })
`
    const result = out(code)
    expect(result).toContain(`{ unavailable: (date) => isWeekend(date, "en-US"), allowOutsideDaySelection: true }`)
    expect(result).toContain(`{ unavailable: isDateUnavailable }`)
  })

  test("replaces rating-group allowHalf with step", () => {
    const code = `
import * as rating from "@zag-js/rating-group"
useMachine(rating.machine, { id: "1", allowHalf: true })
useMachine(rating.machine, { id: "2", allowHalf: false })
useMachine(rating.machine, { id: "3", allowHalf })
`
    const result = out(code)
    expect(result).toContain(`{ id: "1", step: 0.5 }`)
    expect(result).toContain(`{ id: "2" }`)
    expect(result).toContain(`{ id: "3", step: (allowHalf) ? 0.5 : 1 }`)
  })

  test("notes the removed rating-group half state", () => {
    const code = `
import * as rating from "@zag-js/rating-group"
const half = api.getItemState({ index }).half
const css = "[data-rating-group-item][data-half] svg {}"
`
    const notes = messages(code).filter((message) => message.startsWith("rating-group: `data-half`"))
    expect(notes).toHaveLength(2)
  })

  test("notes the removed carousel padding prop", () => {
    const code = `
import * as carousel from "@zag-js/carousel"
const service = useMachine(carousel.machine, { count: 5, padding: "8px" })
`
    expect(messages(code).some((m) => m.includes("carousel: `padding` is removed"))).toBe(true)
  })

  test("expands shorthand props when renaming", () => {
    const code = `
import * as carousel from "@zag-js/carousel"
const service = useMachine(carousel.machine, { slideCount })
`
    expect(out(code)).toContain(`{ count: slideCount }`)
  })

  test("follows Solid/Vue style getters and named machine imports", () => {
    const code = `
import { machine } from "@zag-js/pin-input"
const service = useMachine(machine, () => ({ id: "1", count: 4, sanitizeValue: (v) => v, selectOnFocus: true }))
`
    expect(out(code)).toContain(`({ id: "1", count: 4, normalizeValue: (v) => v })`)
  })

  test("renames pin-input type to validationType", () => {
    const code = `
import * as pinInput from "@zag-js/pin-input"
const service = useMachine(pinInput.machine, { id: "1", count: 6, type: "alphanumeric" })
const button = { type: "button" }
`
    const result = out(code)
    expect(result).toContain(`{ id: "1", count: 6, validationType: "alphanumeric" }`)
    expect(result).toContain(`{ type: "button" }`)
  })

  test("notes the removed pin-input placeholder prop", () => {
    const code = `
import * as pinInput from "@zag-js/pin-input"
const service = useMachine(pinInput.machine, { id: "1", count: 4, placeholder: "*" })
`
    expect(messages(code)).toContain(
      "pin-input: `placeholder` is removed. Set the `placeholder` attribute on each input instead.",
    )
  })

  test("removes tooltip closeOnEscape and closeOnScroll with a note", () => {
    const code = `
import * as tooltip from "@zag-js/tooltip"
const service = useMachine(tooltip.machine, { id: "1", closeOnEscape: false, closeOnScroll: false })
`
    const result = run(code)
    expect(result.code).toContain(`{ id: "1" }`)
    const notes = result.notes.map((n) => n.message).join()
    expect(notes).toContain("`closeOnEscape` is removed")
    expect(notes).toContain("`closeOnScroll` is removed")
  })

  test("removes the tour stepId prop with a note", () => {
    const code = `
import * as tour from "@zag-js/tour"
const service = useMachine(tour.machine, { id: "1", steps, stepId: "welcome" })
`
    const result = run(code)
    expect(result.code).toContain(`{ id: "1", steps }`)
    expect(result.notes.map((n) => n.message)).toContain(
      "tour: `stepId` is removed. Use `api.start(stepId)` to open at a step, and `onStepChange` to track it.",
    )
  })

  test("notes the removed tooltip aria-label prop", () => {
    const code = `
import * as tooltip from "@zag-js/tooltip"
const service = useMachine(tooltip.machine, { id: "1", "aria-label": "Save" })
`
    expect(messages(code)).toContain(
      "tooltip: `aria-label` is removed. Set the `aria-label` attribute on the content element instead.",
    )
  })

  test("rewrites composite and disableLayer", () => {
    const code = `
import * as combobox from "@zag-js/combobox"
import * as tabs from "@zag-js/tabs"
useMachine(combobox.machine, { open: true, disableLayer: true, composite: false })
useMachine(tabs.machine, { composite: false })
`
    const result = out(code)
    expect(result).toContain(`{ inline: true, popupType: "dialog" }`)
    expect(result).toContain(`useMachine(tabs.machine, { virtualFocus: true })`)
  })

  test("folds trapFocus and preventScroll into modal", () => {
    const code = `
import * as dialog from "@zag-js/dialog"
import * as drawer from "@zag-js/drawer"
useMachine(dialog.machine, { modal: false, trapFocus: true, preventScroll: false })
useMachine(drawer.machine, { trapFocus: true, preventScroll: true })
useMachine(dialog.machine, { modal: true, preventScroll: false })
`
    const result = out(code)
    expect(result).toContain(`useMachine(dialog.machine, { modal: "trap-focus" })`)
    expect(result).toMatch(/useMachine\(drawer\.machine, \{\s*\}\)/)
    expect(result).toContain(`preventScroll: false`)
    expect(messages(code).some((m) => m.includes("`preventScroll` is removed"))).toBe(true)
  })

  test("folds closeOnEscape and closeOnInteractOutside into dismissable", () => {
    const code = `
import * as dialog from "@zag-js/dialog"
import * as popover from "@zag-js/popover"
import * as drawer from "@zag-js/drawer"
import * as tour from "@zag-js/tour"
useMachine(dialog.machine, { closeOnInteractOutside: false })
useMachine(popover.machine, { closeOnEscape: false, closeOnInteractOutside: false })
useMachine(drawer.machine, { closeOnEscape: false })
useMachine(tour.machine, { closeOnEscape: true, closeOnInteractOutside: true })
`
    const result = out(code)
    expect(result).toContain(
      `useMachine(dialog.machine, { dismissable: ({ reason }) => reason !== "interact-outside" && reason !== "focus-outside" })`,
    )
    expect(result).toMatch(/useMachine\(popover\.machine, \{ dismissable: false\s*\}\)/)
    expect(result).toContain(`useMachine(drawer.machine, { dismissable: ({ reason }) => reason !== "escape-key" })`)
    expect(result).toMatch(/useMachine\(tour\.machine, \{ dismissable: true\s*\}\)/)
  })

  test("leaves non-literal close flags and removed outside handlers for the user", () => {
    const code = `
import * as dialog from "@zag-js/dialog"
import * as editable from "@zag-js/editable"
useMachine(dialog.machine, { closeOnEscape: canClose, onInteractOutside: guard })
useMachine(editable.machine, { onFocusOutside: track })
`
    expect(out(code)).toContain("closeOnEscape: canClose")
    const notes = messages(code)
    expect(notes.some((m) => m.includes("are replaced by `dismissable`"))).toBe(true)
    expect(notes.some((m) => m.includes("`onInteractOutside` is removed"))).toBe(true)
    expect(notes.some((m) => m.includes("editable: `onFocusOutside` is removed"))).toBe(true)
  })

  test("keeps the outside default of non-modal and alert dialogs when folding the close flags", () => {
    const code = `
import * as dialog from "@zag-js/dialog"
import * as drawer from "@zag-js/drawer"
useMachine(dialog.machine, { modal: false, closeOnEscape: false })
useMachine(dialog.machine, { role: "alertdialog", closeOnEscape: true })
useMachine(drawer.machine, { modal: "trap-focus", closeOnEscape: false })
useMachine(dialog.machine, { ...props, closeOnEscape: false })
`
    const result = out(code)
    expect(result).toMatch(/useMachine\(dialog\.machine, \{ modal: false, dismissable: false\s*\}\)/)
    expect(result).toContain(
      `useMachine(dialog.machine, { role: "alertdialog", dismissable: ({ reason }) => reason !== "interact-outside" && reason !== "focus-outside" })`,
    )
    expect(result).toContain(
      `useMachine(drawer.machine, { modal: "trap-focus", dismissable: ({ reason }) => reason !== "escape-key" })`,
    )
    expect(result).toContain("{ ...props, closeOnEscape: false }")
    expect(messages(code).some((m) => m.includes("are replaced by `dismissable`"))).toBe(true)
  })

  test("leaves the close flags for the user when spread props may set them", () => {
    const code = `
import * as popover from "@zag-js/popover"
const props = { closeOnEscape: false }
useMachine(popover.machine, { ...props, closeOnInteractOutside: false })
`
    expect(out(code)).toContain("{ ...props, closeOnInteractOutside: false }")
    expect(messages(code).some((m) => m.includes("Fold the spread props' flags into it too"))).toBe(true)
  })

  test("keeps a drawer's swipe dismissal when both close flags were off", () => {
    const code = `
import * as drawer from "@zag-js/drawer"
useMachine(drawer.machine, { closeOnEscape: false, closeOnInteractOutside: false })
`
    expect(out(code)).toContain(
      `useMachine(drawer.machine, { dismissable: ({ reason }) => reason === "swipe" || reason === "parent-close" })`,
    )
  })

  test("flags close flags next to an existing dismissable instead of adding a second key", () => {
    const code = `
import * as popover from "@zag-js/popover"
useMachine(popover.machine, { dismissable: false, closeOnEscape: false })
`
    expect(out(code)).toContain("{ dismissable: false, closeOnEscape: false }")
    expect(messages(code).some((m) => m.includes("`dismissable` is or may already be set"))).toBe(true)
  })

  test("flags close flags next to a computed key that may set dismissable", () => {
    const code = `
import * as popover from "@zag-js/popover"
useMachine(popover.machine, { ["dismissable"]: false, closeOnEscape: false })
`
    expect(out(code)).toContain(`{ ["dismissable"]: false, closeOnEscape: false }`)
    expect(messages(code).some((m) => m.includes("`dismissable` is or may already be set"))).toBe(true)
  })

  test("turns slider label arrays into functions", () => {
    const code = `
import * as slider from "@zag-js/slider"
useMachine(slider.machine, { "aria-label": ["Min", "Max"] })
`
    expect(out(code)).toContain(`{ getAriaLabel: ({ index }) => ["Min", "Max"][index] }`)
  })

  test("renames nested ids and translations", () => {
    const code = `
import * as pagination from "@zag-js/pagination"
useMachine(pagination.machine, { ids: { prevTrigger: "p" }, translations: { prevTriggerLabel: "Back" } })
`
    expect(out(code)).toContain(`{ ids: { previousTrigger: "p" }, translations: { previousTriggerLabel: "Back" } }`)
  })

  test("reports changed defaults without adding them", () => {
    const code = `
import * as accordion from "@zag-js/accordion"
const service = useMachine(accordion.machine, {
  id: "faq",
  loopFocus: true,
})
`
    const result = run(code)
    expect(result.code).not.toContain("collapsible")
    expect(result.notes.map((n) => n.message).join()).toContain("Pass `collapsible: false` to keep the v1 behavior")
  })

  test("reports a tour step offset that moved into positioning", () => {
    const code = `
import * as tour from "@zag-js/tour"
const steps = [{ id: "zoom", target, placement: "top", offset: { mainAxis: 16 } }]
`
    expect(messages(code)).toContain(
      "tour: a step's `offset` moved into `positioning`. Write `positioning: { offset: { mainAxis: 16 } }`.",
    )
  })

  test("reports that listbox items highlight on hover by default", () => {
    const code = `
import * as listbox from "@zag-js/listbox"
const service = useMachine(listbox.machine, { id: "1", collection })
`
    const result = run(code)
    expect(result.notes.map((n) => n.message).join()).toContain(
      "Pass `highlightOnHover: false` to keep the v1 behavior",
    )
  })

  test("removes tooltip closeOnPointerDown and reports the interactive default", () => {
    const code = `
import * as tooltip from "@zag-js/tooltip"
const service = useMachine(tooltip.machine, { id: "1", closeOnPointerDown: false, closeOnClick: true })
`
    const result = run(code)
    expect(result.code).toContain(`{ id: "1", closeOnClick: true }`)
    expect(result.notes.map((n) => n.message).join()).toContain("Pass `interactive: false` to keep the v1 behavior")
  })

  test("does not add a default that is already set", () => {
    const code = `
import * as toc from "@zag-js/toc"
useMachine(toc.machine, { multiple: false })
`
    expect(out(code)).toContain(`{ multiple: false }`)
  })

  test("renames async-list load params, keeping local names", () => {
    const code = `
import * as asyncList from "@zag-js/async-list"
useMachine(asyncList.machine, {
  initialFilterText: "a",
  async load({ signal, filterText, sortDescriptor: sd }) {},
})
`
    const result = out(code)
    expect(result).toContain(`initialFilter: "a"`)
    expect(result).toContain(`load({ signal, filter: filterText, sorting: sd })`)
  })

  test("rewrites toggle onPressedChange params to the details object", () => {
    const code = `
import * as toggle from "@zag-js/toggle"
useMachine(toggle.machine, { onPressedChange(pressed) {} })
useMachine(toggle.machine, { onPressedChange: (next: boolean) => {} })
useMachine(toggle.machine, { onPressedChange: async next => {} })
`
    const result = out(code)
    expect(result).toContain(`onPressedChange({ pressed }) {}`)
    expect(result).toContain(`onPressedChange: ({ pressed: next }) => {}`)
    expect(result).toContain(`onPressedChange: async ({ pressed: next }) => {}`)
  })

  test("wraps toggle onPressedChange references", () => {
    const code = `
import * as toggle from "@zag-js/toggle"
useMachine(toggle.machine, { onPressedChange: setPressed })
useMachine(toggle.machine, { onPressedChange })
`
    const result = out(code)
    expect(result).toContain(`onPressedChange: (details) => setPressed(details.pressed)`)
    expect(result).toContain(`onPressedChange: (details) => onPressedChange(details.pressed)`)
  })

  test("reports toggle onPressedChange it can't rewrite", () => {
    const code = `
import * as toggle from "@zag-js/toggle"
useMachine(toggle.machine, { onPressedChange: makeHandler() })
`
    expect(messages(code).some((m) => m.includes("`onPressedChange` now receives `{ pressed }`"))).toBe(true)
  })

  test("handles typed props objects", () => {
    const code = `
import * as carousel from "@zag-js/carousel"
const props: carousel.Props = { slideCount: 3 }
`
    expect(out(code)).toContain(`{ count: 3 }`)
  })
})

describe("api members", () => {
  test("renames marquee resume and togglePause", () => {
    const code = `
import * as marquee from "@zag-js/marquee"
const api = marquee.connect(service, normalizeProps)
api.resume()
api.togglePause()
const details: marquee.PauseStatusDetails = { paused: true }
`
    const result = out(code)
    expect(result).toContain("api.play()")
    expect(result).toContain("api.togglePlaying()")
    expect(result).toContain("marquee.PlayingChangeDetails")
  })

  test("renames tags-input sanitizeValue", () => {
    const code = `
import * as tagsInput from "@zag-js/tags-input"
const service = useMachine(tagsInput.machine, { id: "1", sanitizeValue: (v) => v.trim() })
`
    expect(out(code)).toContain("normalizeValue: (v) => v.trim()")
  })

  test("renames tags-input atMax and reports removed setters", () => {
    const code = `
import * as tagsInput from "@zag-js/tags-input"
const api = tagsInput.connect(service, normalizeProps)
const full = api.atMax
api.setValueAtIndex(0, "Rome")
api.clearInputValue()
`
    const result = run(code)
    expect(result.code).toContain("api.isAtMax")
    const notes = result.notes.map((n) => n.message)
    expect(notes.some((m) => m.includes("`api.setValueAtIndex` is removed"))).toBe(true)
    expect(notes.some((m) => m.includes("`api.clearInputValue` is removed"))).toBe(true)
  })

  test("renames distinctive members", () => {
    const code = `
import * as pagination from "@zag-js/pagination"
const api = pagination.connect(service, normalizeProps)
api.goToPrevPage()
const t = <button {...api.getPrevTriggerProps()} />
`
    const result = out(code)
    expect(result).toContain(`api.goToPreviousPage()`)
    expect(result).toContain(`api.getPreviousTriggerProps()`)
  })

  test("renames generic members only on the resolved api", () => {
    const code = `
import * as asyncList from "@zag-js/async-list"
const list = asyncList.connect(service)
const loading = query.loading
if (list.loading) list.sort({ column: "a" })
`
    const result = out(code)
    expect(result).toContain(`query.loading`)
    expect(result).toContain(`if (list.isLoading) list.setSorting({ column: "a" })`)
  })

  test("resolves Vue computed and Solid memo apis", () => {
    const vue = `
import * as listbox from "@zag-js/listbox"
const api = computed(() => listbox.connect(service, normalizeProps))
api.value.highlightValue("a")
`
    expect(out(vue, "a.ts")).toContain(`api.value.setHighlightedValue("a")`)

    const solid = `
import * as listbox from "@zag-js/listbox"
const api = createMemo(() => listbox.connect(service, normalizeProps))
api().highlightValue("a")
`
    expect(out(solid)).toContain(`api().setHighlightedValue("a")`)
  })

  test("turns clearHighlightValue into setHighlightedValue(null)", () => {
    const code = `
import * as select from "@zag-js/select"
const api = select.connect(service, normalizeProps)
api.clearHighlightValue()
`
    expect(out(code)).toContain(`api.setHighlightedValue(null)`)
  })

  test("migrates tree-view getters and indicator types", () => {
    const code = `
import * as tree from "@zag-js/tree-view"
function Node(props: { api: tree.Api; nodeProps: tree.NodeProps }) {
  const { api, nodeProps } = props
  return (
    <div {...api.getBranchProps(nodeProps)}>
      <div {...api.getBranchControlProps(nodeProps)}>
        <span {...api.getBranchIndicatorProps(nodeProps)} />
      </div>
      <div {...api.getItemProps(nodeProps)} />
      <span {...api.getItemIndicatorProps({ node })} />
    </div>
  )
}
`
    const result = run(code)
    expect(result.code).toContain(`api.getNodeGroupProps(nodeProps)`)
    expect(result.code).toContain(`api.getNodeProps(nodeProps)`)
    expect(result.code).toContain(`api.getNodeIndicatorProps({ ...nodeProps, type: "expanded" })`)
    expect(result.code).toContain(`api.getNodeIndicatorProps({ node, type: "selected" })`)
    expect(result.code).not.toContain("getItemProps")
    expect(result.notes.map((n) => n.message).join()).toMatch(/one node model/)
  })

  test("does not rename getItemProps when another machine is in the file", () => {
    const code = `
import * as tree from "@zag-js/tree-view"
import * as select from "@zag-js/select"
const selectApi = select.connect(s, normalizeProps)
selectApi.getItemProps({ item })
`
    expect(out(code)).toContain(`selectApi.getItemProps({ item })`)
  })

  test("leaves look-alike apis from other libraries alone", () => {
    const code = `
import useEmblaCarousel from "embla-carousel-react"
emblaApi.scrollPrev()
`
    expect(out(code)).toBe(code)
  })

  test("renames tour actions and hover-card states", () => {
    const tour = `
import * as tour from "@zag-js/tour"
const steps = [{ id: "a", actions: [{ label: "Back", action: "prev" }], effect({ actions }) { actions.prev() } }]
`
    const result = out(tour)
    expect(result).toContain(`action: "previous"`)
    expect(result).toContain(`actions.previous()`)

    const hover = `
import * as hoverCard from "@zag-js/hover-card"
service.state.matches("closing")
`
    expect(out(hover)).toContain(`matches("open.closing")`)
  })

  test("reports popover api.portalled without rewriting it", () => {
    const code = `
import * as popover from "@zag-js/popover"
const api = popover.connect(service, normalizeProps)
const Wrapper = api.portalled ? Portal : Fragment
const off = { disabled: !api.portalled }
`
    const result = run(code)
    expect(result.code).toBe(code)
    expect(result.notes.filter((n) => n.message.includes("portalled")).map((n) => n.line)).toEqual([4, 5])

    const vue = `<script setup lang="ts">
import * as popover from "@zag-js/popover"
</script>
<template><Teleport to="body" :disabled="!api.portalled"></Teleport></template>
`
    const vueResult = run(vue, "P.vue")
    expect(vueResult.code).toBe(vue)
    expect(vueResult.notes.filter((n) => n.message.includes("portalled")).map((n) => n.line)).toEqual([4])
  })

  test("flags removed members", () => {
    const code = `
import * as avatar from "@zag-js/avatar"
const api = avatar.connect(service, normalizeProps)
api.setSrc("a.png")
`
    expect(messages(code).join()).toMatch(/setSrc/)
  })

  test("flags the timer progressPercent rename", () => {
    const code = `
import * as timer from "@zag-js/timer"
const api = timer.connect(service, normalizeProps)
const width = api.progressPercent * 100
`
    expect(messages(code).join()).toMatch(/api\.progress`/)
  })

  test("flags the removed pin-input setValueAtIndex", () => {
    const code = `
import * as pinInput from "@zag-js/pin-input"
const api = pinInput.connect(service, normalizeProps)
api.setValueAtIndex(0, "1")
`
    expect(messages(code).join()).toMatch(/setValueAtIndex/)
  })
})

describe("found while migrating the v1 examples", () => {
  test("resolves the right api when two components share the name `api`", () => {
    const code = `
import * as carousel from "@zag-js/carousel"
import * as dialog from "@zag-js/dialog"
function A() {
  const api = carousel.connect(s, normalizeProps)
  return <button {...api.getPrevTriggerProps()} />
}
function B() {
  const api = dialog.connect(s, normalizeProps)
  return <div {...api.getContentProps()} />
}
`
    expect(out(code)).toContain(`api.getPreviousTriggerProps()`)
  })

  test("keeps generic renames ambiguous when one name holds several apis", () => {
    const code = `
import * as tree from "@zag-js/tree-view"
import * as select from "@zag-js/select"
function A() { const api = tree.connect(s, n); return api.getItemProps(p) }
function B() { const api = select.connect(s, n); return api.getItemProps(p) }
`
    const result = run(code)
    expect(result.code).toBe(code)
    expect(result.notes.some((n) => n.message.includes("getItemProps"))).toBe(true)
  })

  test("renames module exports", () => {
    const code = `
import * as floating from "@zag-js/floating-panel"
import { handles, type HandlePosition } from "@zag-js/image-cropper"
const axes: floating.ResizeTriggerAxis[] = floating.resizeTriggerAxes
handles.map((position: HandlePosition) => position)
`
    const result = out(code)
    expect(result).toContain(`placements as handles`)
    expect(result).toContain(`HandlePlacement as HandlePosition`)
    expect(result).toContain(`const axes: floating.HandlePlacement[] = floating.resizeTriggerPlacements`)
  })

  test("follows async-list wrapped in a useAsyncList hook", () => {
    const code = `
const list = useAsyncList<Item>({
  async load({ signal, filterText }) {},
  sort({ items, descriptor }) {},
})
if (list.loading) list.setFilterText("a")
`
    const result = out(code)
    expect(result).toContain(`load({ signal, filter: filterText })`)
    expect(result).toContain(`sort({ items, sorting: descriptor })`)
    expect(result).toContain(`if (list.isLoading) list.setFilter("a")`)
  })

  test("maps number-input range props to allowOutOfRange", () => {
    const code = `
import * as numberInput from "@zag-js/number-input"
useMachine(numberInput.machine, { clampValueOnBlur: false, min: 0 })
useMachine(numberInput.machine, { allowOverflow: true, clampValueOnBlur: false })
useMachine(numberInput.machine, { allowOverflow: false, clampValueOnBlur: true })
`
    const result = out(code)
    expect(result).toContain(`{ allowOutOfRange: true, min: 0 }`)
    expect(result).toContain(`{ allowOutOfRange: true }`)
    expect(result).toContain(`useMachine(numberInput.machine, {  })`)
  })

  test("sees through a type assertion on the machine", () => {
    const code = `
import * as asyncList from "@zag-js/async-list"
useMachine(asyncList.machine as asyncList.Machine<Item, string>, { async load({ filterText }) {} })
`
    const result = run(code)
    expect(result.code).toContain(`load({ filter: filterText })`)
    expect(result.notes.some((n) => n.message.includes("four type parameters"))).toBe(true)
  })

  test("does not touch the v2 sorting descriptor on a second run", () => {
    const code = `
import * as asyncList from "@zag-js/async-list"
const list = asyncList.connect(service)
const busy = list.sorting
const dir = list.sorting?.direction
`
    const once = out(code)
    expect(once).toContain(`const busy = list.isSorting`)
    expect(once).toContain(`const dir = list.sorting?.direction`)
    expect(out(once)).toBe(once)
  })

  test("removes several trailing props cleanly", () => {
    const code = `
import * as numberInput from "@zag-js/number-input"
useMachine(numberInput.machine, { min: 0, allowOverflow: false, clampValueOnBlur: true })
`
    expect(out(code)).toContain(`useMachine(numberInput.machine, { min: 0 })`)
  })
})

describe("single-file components", () => {
  test("transforms Vue script, template and styles", () => {
    const vue = `<script setup lang="ts">
import * as pagination from "@zag-js/pagination"
const api = computed(() => pagination.connect(service, normalizeProps))
</script>

<template>
  <button v-bind="api.getPrevTriggerProps()" @click="api.goToPrevPage()">Prev</button>
</template>

<style>
[data-scope="pagination"][data-part="prev-trigger"] { color: red }
</style>
`
    const result = out(vue, "Pager.vue")
    expect(result).toContain(`v-bind="api.getPreviousTriggerProps()"`)
    expect(result).toContain(`@click="api.goToPreviousPage()"`)
    expect(result).toContain(`[data-pagination-previous-trigger] { color: red }`)
  })

  test("transforms Svelte templates for a tree-view-only file", () => {
    const svelte = `<script lang="ts">
  import * as tree from "@zag-js/tree-view"
  let { api, nodeProps }: { api: tree.Api; nodeProps: tree.NodeProps } = $props()
</script>

<div {...api.getItemProps(nodeProps)}></div>
`
    expect(out(svelte, "Node.svelte")).toContain(`{...api.getNodeProps(nodeProps)}`)
  })

  test("adds the indicator type to an inline object in templates", () => {
    const svelte = `<script lang="ts">
  import * as tree from "@zag-js/tree-view"
</script>
<span {...api.getBranchIndicatorProps({ indexPath, node })}></span>
`
    expect(out(svelte, "Node.svelte")).toContain(`api.getNodeIndicatorProps({ indexPath, node, type: "expanded" })`)
  })

  test("adds the indicator type in templates", () => {
    const vue = `<script setup lang="ts">
import * as tree from "@zag-js/tree-view"
</script>
<template><span v-bind="api.getBranchIndicatorProps(nodeProps)" /></template>
`
    expect(out(vue, "Node.vue")).toContain(`api.getNodeIndicatorProps({ ...nodeProps, type: "expanded" })`)
  })
})

test("is idempotent", () => {
  const code = `
import * as accordion from "@zag-js/accordion"
import * as pagination from "@zag-js/pagination"
const api = pagination.connect(service, normalizeProps)
useMachine(accordion.machine, { id: "a" })
api.goToPrevPage()
const s = '[data-scope="menu"][data-part="item"]'
`
  const once = out(code)
  expect(out(once)).toBe(once)
})

describe("editable submit becomes commit", () => {
  test("renames submit and reports the removed triggers", () => {
    const code = `
import * as editable from "@zag-js/editable"
const api = editable.connect(service, normalizeProps)
const save = <button {...api.getSubmitTriggerProps()} />
api.submit()
`
    expect(out(code)).toContain("api.commit()")
    expect(messages(code).some((m) => m.includes("`api.getSubmitTriggerProps` is removed"))).toBe(true)
  })
})

describe("delete triggers become remove triggers", () => {
  test("renames the part in selectors", () => {
    expect(out(`[data-scope="tags-input"][data-part="item-delete-trigger"] {}`, "a.css")).toMatchInlineSnapshot(
      `"[data-tags-input-item-remove-trigger] {}"`,
    )
    expect(out(`[data-scope="file-upload"][data-part="item-delete-trigger"] {}`, "a.css")).toMatchInlineSnapshot(
      `"[data-file-upload-item-remove-trigger] {}"`,
    )
  })

  test("renames the prop getter and removeFile", () => {
    const code = `
import * as fileUpload from "@zag-js/file-upload"
const api = fileUpload.connect(service, normalizeProps)
const remove = <button {...api.getItemDeleteTriggerProps({ file })} onClick={() => api.deleteFile(file)} />
`
    expect(out(code)).toMatchInlineSnapshot(`
      "
      import * as fileUpload from "@zag-js/file-upload"
      const api = fileUpload.connect(service, normalizeProps)
      const remove = <button {...api.getItemRemoveTriggerProps({ file })} onClick={() => api.removeFile(file)} />
      "
    `)
  })

  test("leaves an app's own deleteFile alone", () => {
    const code = `
import * as fileUpload from "@zag-js/file-upload"
const api = fileUpload.connect(service, normalizeProps)
storage.deleteFile(path)
`
    expect(out(code)).toContain("storage.deleteFile(path)")
  })

  test("renames nested ids and translations", () => {
    const code = `
import * as tagsInput from "@zag-js/tags-input"
useMachine(tagsInput.machine, {
  ids: { itemDeleteTrigger: (opts) => opts.value },
  translations: { deleteTagTriggerLabel: (value) => value, tagDeleted: (value) => value },
})
`
    expect(out(code)).toMatchInlineSnapshot(`
      "
      import * as tagsInput from "@zag-js/tags-input"
      useMachine(tagsInput.machine, {
        ids: { itemRemoveTrigger: (opts) => opts.value },
        translations: { removeTagTriggerLabel: (value) => value, tagRemoved: (value) => value },
      })
      "
    `)
  })
})

describe("package moves", () => {
  test("points moved packages at their dom-query entrypoint", () => {
    expect(out(`import { trapFocus } from "@zag-js/focus-trap"`)).toBe(
      `import { trapFocus } from "@zag-js/dom-query/focus-trap"`,
    )
    expect(out(`import { trackDismissableElement } from '@zag-js/dismissable'`)).toBe(
      `import { trackDismissableElement } from '@zag-js/dom-query/dismissable'`,
    )
  })

  test("renames exports that moved under a new name, keeping local names", () => {
    expect(out(`import { ariaHidden } from "@zag-js/aria-hidden"`)).toBe(
      `import { inertOutside as ariaHidden } from "@zag-js/dom-query/inert"`,
    )
    expect(out(`import { preventBodyScroll as lock } from "@zag-js/remove-scroll"`)).toBe(
      `import { lockScroll as lock } from "@zag-js/dom-query/scroll-lock"`,
    )
  })

  test("rewrites re-exports", () => {
    expect(out(`export { ariaHidden } from "@zag-js/aria-hidden"`)).toBe(
      `export { inertOutside as ariaHidden } from "@zag-js/dom-query/inert"`,
    )
    expect(out(`export * from "@zag-js/safe-area"`)).toBe(`export * from "@zag-js/dom-query/safe-area"`)
  })

  test("leaves packages that didn't move alone", () => {
    expect(out(`import { createHotkeyStore } from "@zag-js/hotkeys"`)).toBe(
      `import { createHotkeyStore } from "@zag-js/hotkeys"`,
    )
  })

  test("moves utility packages into @zag-js/utils", () => {
    expect(out(`import { parseColor } from "@zag-js/color-utils";`)).toBe(
      `import { parseColor } from "@zag-js/utils/color";`,
    )
    expect(out(`import type { JsonNode } from "@zag-js/json-tree-utils"`)).toBe(
      `import type { JsonNode } from "@zag-js/utils/json-tree"`,
    )
    expect(out(`import { createAnatomy } from "@zag-js/anatomy"`)).toBe(
      `import { createAnatomy } from "@zag-js/utils/anatomy"`,
    )
  })

  test("splits an import whose names moved to different places", () => {
    expect(out(`import { createFilter, formatNumber, type FilterOptions } from "@zag-js/i18n-utils"`)).toBe(
      [
        `import { createFilter, type FilterOptions } from "@zag-js/utils/search"`,
        `import { formatNumber } from "@zag-js/utils/i18n"`,
      ].join("\n"),
    )
    expect(out(`import { getElementRect, createRect } from "@zag-js/rect-utils";`)).toBe(
      [
        `import { getElementRect } from "@zag-js/dom-query";`,
        `import { createRect } from "@zag-js/utils/geometry";`,
      ].join("\n"),
    )
  })

  test("notes names with no v2 equivalent", () => {
    expect(messages(`import { resizeRect } from "@zag-js/rect-utils"`)).toContain(
      "@zag-js/rect-utils: `resizeRect` is removed in v2.",
    )
  })

  test("notes a package with no v2 version and leaves its import alone", () => {
    const input = `import * as cascadeSelect from "@zag-js/cascade-select"`
    expect(out(input)).toBe(input)
    expect(messages(input).join()).toContain("`@zag-js/cascade-select` is removed in v2.")
  })

  test("notes split names a namespace import can't follow", () => {
    const result = run(`import * as rect from "@zag-js/rect-utils"`)
    expect(result.code).toBe(`import * as rect from "@zag-js/utils/geometry"`)
    expect(result.notes.map((n) => n.message).join()).toContain("getElementRect")
  })
})

describe("elixir", () => {
  test("merges data-scope and data-part map entries in connect.ex", () => {
    const ex = [
      `    %{`,
      `      "data-scope" => "select",`,
      `      "data-part" => "root",`,
      `      "data-orientation" => orientation`,
      `    }`,
      `    %{"data-part" => "prev-trigger", "data-scope" => "carousel"}`,
    ].join("\n")
    expect(out(ex, "connect.ex")).toBe(
      [
        `    %{`,
        `      "data-select-root" => "",`,
        `      "data-orientation" => orientation`,
        `    }`,
        `    %{"data-carousel-previous-trigger" => ""}`,
      ].join("\n"),
    )
  })

  test("merges data-scope and data-part attributes in HEEx", () => {
    const heex = [
      `<div data-scope="dialog" data-part="backdrop" hidden />`,
      `<button`,
      `  type="button"`,
      `  data-scope="accordion"`,
      `  class={if @open > 0, do: "a", else: "b"}`,
      `  data-part="item-trigger"`,
      `>`,
    ].join("\n")
    expect(out(heex, "page.html.heex")).toBe(
      [
        `<div data-dialog-backdrop hidden />`,
        `<button`,
        `  type="button"`,
        `  data-accordion-item-trigger`,
        `  class={if @open > 0, do: "a", else: "b"}`,
        `>`,
      ].join("\n"),
    )
  })

  test("rewrites ~H templates and CSS in doc strings, but not other code", () => {
    const ex = [
      `  @moduledoc """`,
      `  [data-scope="collapsible"][data-part="content"] {}`,
      `  """`,
      `  def render(assigns) do`,
      `    ~H"""`,
      `    <div data-scope="collapsible" data-part="root">{@inner}</div>`,
      `    """`,
      `  end`,
      `  def lt(a, b), do: a <b and data-scope="x"`,
    ].join("\n")
    expect(out(ex, "collapsible.ex")).toBe(
      [
        `  @moduledoc """`,
        `  [data-collapsible-content] {}`,
        `  """`,
        `  def render(assigns) do`,
        `    ~H"""`,
        `    <div data-collapsible-root>{@inner}</div>`,
        `    """`,
        `  end`,
        `  def lt(a, b), do: a <b and data-scope="x"`,
      ].join("\n"),
    )
  })

  test("reports attributes it can't pair up, on the line they end up on", () => {
    const heex = [
      `<div data-scope="x" data-part="y" />`,
      `<th`,
      `  data-scope="data-table"`,
      `  data-part={cell_part(index)}`,
      `/>`,
      `<span data-part="label" />`,
    ].join("\n")
    const result = run(heex, "table.heex")
    expect(result.notes.map((n) => [n.line, n.message.split(".")[0]])).toEqual([
      [3, "`data-scope`/`data-part` are computed here"],
      [6, "`data-part` has no matching `data-scope` on this tag"],
    ])
    expect(messages(`%{"data-scope" => scope, "data-part" => "root"}`, "connect.ex")).toHaveLength(2)
  })

  test("leaves Elixir files without part attributes alone", () => {
    const ex = `defmodule A do\n  def a(x) when x < 1, do: %{"data-state" => "open"}\nend\n`
    expect(run(ex, "a.ex")).toEqual({ code: ex, changes: 0, notes: [] })
  })
})
