import { afterEach, describe, expect, test, vi } from "vitest"
import { serializeElements } from "../src/in-page"
import {
  AccordionModel,
  ComboboxModel,
  configure,
  DialogModel,
  DrawerModel,
  DomDriver,
  installDomShims,
  resetConfig,
  SegmentedControlModel,
  SelectModel,
  SwitchModel,
  userEventInput,
} from "../src/vitest"

// The package's own behavior, on static markup: machines are tested in their packages

const isBrowser = navigator.userAgent.includes("Chrome")

function render(html: string) {
  document.body.innerHTML = html
  return document.body.firstElementChild as HTMLElement
}

afterEach(() => {
  document.body.innerHTML = ""
  resetConfig()
  vi.restoreAllMocks()
})

const closedDialog = `
  <div>
    <button data-dialog-trigger aria-controls="content">Open</button>
    <div id="content" data-dialog-content hidden><button data-dialog-close-trigger>Close</button></div>
  </div>`

const switches = `
  <div>
    <label data-switch-root><input type="checkbox" /><span data-switch-label>Wi-Fi</span></label>
    <label data-switch-root><input type="checkbox" checked /><span data-switch-label>Bluetooth</span></label>
    <label data-switch-root aria-label="Wi-Fi calling"><input type="checkbox" checked /></label>
  </div>`

const selectItems = `
  <div data-select-root>
    <button data-select-trigger aria-controls="list content">Country</button>
    <div id="content" data-select-content>
      <div data-select-item data-value="NG"><span>Nigeria</span><span>✓</span></div>
      <div data-select-item data-value="NE"><span>Niger</span><span>✓</span></div>
      <div data-select-item data-value="GH" data-highlighted>Ghana (GH)</div>
    </div>
  </div>`

describe("model / failures", () => {
  test("a failed assertion lists the steps and the parts", async () => {
    const I = new DialogModel({ element: render(closedDialog), timeout: 40 })

    await I.dontSeeContent()
    const error = await I.seeContent().catch((error: Error) => error)

    expect(String(error)).toContain("Dialog › seeContent() failed after 40ms")
    expect(String(error)).toContain("✓ Dialog › dontSeeContent()")
    expect(String(error)).toContain("✗ Dialog › seeContent()")
    expect(String(error)).toContain("content: <div> hidden")
  })

  test("an action on a missing part fails with its name", async () => {
    const I = new DialogModel({ element: render(`<div></div>`), timeout: 40 })

    const error = await I.clickTrigger().catch((error: Error) => error)

    expect(String(error)).toContain("Dialog › clickTrigger() failed: trigger not found after 40ms")
  })
})

const sharedDrawer = `
  <div>
    <button data-drawer-trigger="a" data-value="1" aria-controls="content">One</button>
    <button data-drawer-trigger="a" data-value="2" aria-controls="content">Two</button>
    <div id="content" data-drawer-content="a">Shared</div>
  </div>`

const swipeDrawers = `
  <div>
    <div data-drawer-swipe-area="a"></div>
    <div data-drawer-content="b" hidden>Other</div>
    <div data-drawer-content="a">Mine</div>
  </div>`

describe("model / finding popup parts", () => {
  test("a trigger is picked by its value when several share a popup", async () => {
    const I = new DrawerModel({ element: render(sharedDrawer) })

    await I.focusTrigger({ value: "2" })

    await I.seeTriggerIsFocused({ value: "2" })
    await I.seeContent({ value: "2" })
    expect(document.activeElement?.textContent).toBe("Two")
  })

  test("a dialog without a trigger is its own root", async () => {
    const I = new DialogModel({ element: render(`<div data-dialog-content>Hello</div>`) })

    await I.seeInContent("Hello")
  })

  test("a drawer without a trigger is found by its swipe area's id", async () => {
    const I = new DrawerModel({ element: render(swipeDrawers) })

    await I.seeContent()
  })
})

// Moves the highlight on arrow keys and records the highlighted value on Enter, like a listbox
function keyboardListbox(root: HTMLElement) {
  const items = Array.from(root.querySelectorAll<HTMLElement>("[data-select-item]"))
  const enabled = items.filter((el) => !el.hasAttribute("data-disabled"))
  const controller = new AbortController()
  let selected: string | undefined
  document.addEventListener(
    "keydown",
    (event) => {
      const current = enabled.findIndex((el) => el.hasAttribute("data-highlighted"))
      if (event.key === "Enter") selected = enabled[current]?.dataset.value
      if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return
      const next = event.key === "ArrowDown" ? Math.min(current + 1, enabled.length - 1) : Math.max(current - 1, 0)
      items.forEach((el) => el.removeAttribute("data-highlighted"))
      enabled[next]!.setAttribute("data-highlighted", "")
    },
    { signal: controller.signal },
  )
  return { selected: () => selected, remove: () => controller.abort() }
}

// The element itself as a target, to drive one element through the DOM driver
const self = { name: "element", locate: { kind: "root" } } as const

describe("dom input", () => {
  test.skipIf(navigator.userAgent.includes("Chrome"))("typing lets the page respond between keys", async () => {
    const [first, second] = Array.from(render(`<div><input /><input /></div>`).querySelectorAll("input"))
    first!.addEventListener("input", () => setTimeout(() => second!.focus(), 0))
    first!.focus()

    await new DomDriver(first!).type("12")

    expect([first!.value, second!.value]).toEqual(["1", "2"])
  })

  test.skipIf(navigator.userAgent.includes("Chrome"))(
    "typing skips a character whose beforeinput is prevented",
    async () => {
      const input = render(`<input />`) as HTMLInputElement
      input.addEventListener("beforeinput", (event) => {
        if (!/^[0-9]$/.test((event as InputEvent).data ?? "")) event.preventDefault()
      })
      input.focus()

      await new DomDriver(input).type("1x2")

      expect(input.value).toBe("12")
    },
  )

  test.skipIf(navigator.userAgent.includes("Chrome"))(
    "a click lets the page respond between press and release",
    async () => {
      const button = render(`<button>Press</button>`)
      let pressed = false
      let pressedAtRelease = false
      button.addEventListener("pointerdown", () => setTimeout(() => (pressed = true), 0))
      button.addEventListener("pointerup", () => (pressedAtRelease = pressed))

      await new DomDriver(button).click(self, { interactionType: "mouse" })

      expect(pressedAtRelease).toBe(true)
    },
  )

  test.skipIf(navigator.userAgent.includes("Chrome"))(
    "a click doesn't move the pointer again when it's already over the element",
    async () => {
      const button = render(`<button>Press</button>`)
      const driver = new DomDriver(button)
      let moves = 0
      button.addEventListener("pointermove", () => moves++)

      await driver.hover(self)
      await driver.click(self, { interactionType: "mouse" })

      expect(moves).toBe(1)
    },
  )

  test.skipIf(navigator.userAgent.includes("Chrome"))("clicking a label focuses its control", async () => {
    const root = render(`<div><label for="name">Name</label><input id="name" /></div>`)

    await new DomDriver(root.querySelector("label")!).click(self, { interactionType: "mouse" })

    expect(document.activeElement).toBe(root.querySelector("input"))
  })

  test.skipIf(navigator.userAgent.includes("Chrome"))("arrow keys move the checked radio in its group", async () => {
    const root = render(`<div>
      <input type="radio" name="fw" value="react" checked />
      <input type="radio" name="fw" value="solid" disabled />
      <input type="radio" name="fw" value="vue" />
    </div>`)
    const [react, , vue] = Array.from(root.querySelectorAll("input"))
    react!.focus()

    await new DomDriver(react!).press("ArrowDown")
    expect([document.activeElement, vue!.checked]).toEqual([vue, true])

    await new DomDriver(vue!).press("ArrowUp")
    expect([document.activeElement, react!.checked]).toEqual([react, true])
  })

  test.skipIf(navigator.userAgent.includes("Chrome"))("a forced click on a disabled element does nothing", async () => {
    const button = render(`<button disabled>Press</button>`)
    let clicks = 0
    button.addEventListener("click", () => clicks++)

    await new DomDriver(button).click(self, { interactionType: "mouse", force: true })

    expect(clicks).toBe(0)
  })

  test.skipIf(navigator.userAgent.includes("Chrome"))("focusing is keyboard focus", async () => {
    const button = render(`<button>Press</button>`)
    const keys: string[] = []
    document.addEventListener("keydown", (event) => keys.push(event.key), { once: true })

    await new DomDriver(button).focus(self)

    expect(keys).toEqual(["Tab"])
    expect(document.activeElement).toBe(button)
  })
})

describe("driver / held pointer", () => {
  function recordPointer(el: HTMLElement) {
    const events: string[] = []
    const record = (event: Event) => events.push(`${event.type} ${(event as MouseEvent).buttons}`)
    el.addEventListener("pointerdown", record)
    el.addEventListener("pointermove", record)
    el.addEventListener("pointerup", record)
    return events
  }

  test("stays down between steps until released", async () => {
    const root = render(`<button>Drag</button>`)
    const driver = new DomDriver(root)
    await driver.movePointerTo(self)
    const events = recordPointer(root)

    await driver.pressPointer()
    await driver.movePointerTo(self, { position: { x: 40, y: 0 } })
    expect(events).toEqual(["pointerdown 1", "pointermove 1"])

    await driver.releasePointer()
    await driver.movePointerTo(self, { position: { x: 60, y: 0 } })
    expect(events).toEqual(["pointerdown 1", "pointermove 1", "pointerup 0", "pointermove 0"])
  })

  test("lifts where it was last moved to", async () => {
    const root = render(`<button>Drag</button>`)
    const driver = new DomDriver(root)
    const left = root.getBoundingClientRect().left
    let releasedAt: number | undefined
    root.addEventListener("pointerup", (event) => (releasedAt = event.clientX))

    await driver.movePointerTo(self, { position: { x: 5, y: 0 } })
    await driver.pressPointer()
    await driver.movePointerTo(self, { position: { x: 200, y: 0 } })
    await driver.releasePointer()
    expect(releasedAt).toBeCloseTo(left + 200, 0)
  })

  test("can't be pressed before it is somewhere", async () => {
    const driver = new DomDriver(render(`<button>Drag</button>`))
    await expect(driver.pressPointer()).rejects.toThrow("movePointerTo")
  })
})

describe("model / form reset", () => {
  test("resets the form around the component", async () => {
    render(`<form>${switches}</form>`)
    const input = document.querySelector("input")!
    input.checked = true

    await new SwitchModel({ text: "Wi-Fi" }).resetForm()
    expect(input.checked).toBe(false)
  })

  test("fails when the component isn't in a form", async () => {
    render(switches)
    const reset = new SwitchModel({ text: "Wi-Fi", timeout: 50 }).resetForm()
    await expect(reset).rejects.toThrow("form not found")
  })
})

describe("combobox / form value", () => {
  test("an empty input still submits an empty value", async () => {
    const html = `<div data-combobox-root><input data-combobox-hidden-input name="country" value="" /></div>`
    const I = new ComboboxModel({ element: render(html), timeout: 40 })

    await I.seeFormValue([""])
  })

  test("a disabled or unnamed input submits nothing", async () => {
    const html = `
      <div data-combobox-root>
        <input data-combobox-hidden-input value="NG" />
        <input data-combobox-hidden-input name="country" value="GH" disabled />
      </div>`
    const I = new ComboboxModel({ element: render(html), timeout: 40 })

    await I.seeFormValue([])
  })
})

describe("model / keyboard selection", () => {
  test("selectOption moves up to an item above the highlighted one", async () => {
    const root = render(selectItems)
    const listbox = keyboardListbox(root)
    const I = new SelectModel({ element: root, interactionType: "keyboard" })

    await I.selectOption("Nigeria")

    expect(listbox.selected()).toBe("NG")
    listbox.remove()
  })

  test("selectOption fails when the item can't be highlighted", async () => {
    const root = render(selectItems)
    root.querySelector('[data-value="NE"]')!.setAttribute("data-disabled", "")
    const listbox = keyboardListbox(root)
    const I = new SelectModel({ element: root, interactionType: "keyboard" })

    await expect(I.selectOption("Niger", { exact: true })).rejects.toThrow(/Niger/)
    expect(listbox.selected()).toBeUndefined()
    listbox.remove()
  })
})

describe("model / finding", () => {
  test("with() matches the label text", async () => {
    render(switches)
    const I = new SwitchModel({ label: "Bluetooth" })

    expect(await I.grabIsChecked()).toBe(true)
    await I.focus()
    expect(document.activeElement).toBe(document.querySelectorAll("input")[1])
  })

  test("with() matches aria-label", async () => {
    render(switches)
    const I = new SwitchModel({ label: "Wi-Fi calling" })

    await I.focus()
    expect(document.activeElement).toBe(document.querySelectorAll("input")[2])
  })

  test("with() fails when more than one root matches", async () => {
    render(switches)
    const I = new SwitchModel({})

    const error = await I.focus().catch((error: Error) => error)

    expect(String(error)).toContain("Switch › focus() failed: Root (no filter) matches 3 elements:")
    expect(String(error)).toContain(`- "Wi-Fi calling"`)
  })

  test("an item's exact text wins over a longer match", async () => {
    const I = new SelectModel({ element: render(selectItems) })

    await I.clickItem("Niger")
    expect(document.activeElement).toBe(document.body)
    expect((await I.grabHighlightedItem()) ?? "").toBe("Ghana (GH)")
    await I.seeItemIsHighlighted("Ghana")
  })
})

describe("text matching", () => {
  const countries = `
    <div data-select-root>
      <button data-select-trigger aria-controls="c">Country</button>
      <div id="c" data-select-content>
        <div data-select-item>Nigeria (NG)</div>
        <div data-select-item>Niger (NE)</div>
        <div data-select-item>Ghana (GH)<script>var ignored = 1</script></div>
        <div data-select-item>South   Africa (ZA)</div>
      </div>
    </div>`

  const highlight = (text: string) => {
    for (const el of document.querySelectorAll("[data-select-item]")) {
      el.toggleAttribute("data-highlighted", el.textContent!.startsWith(text))
    }
  }

  test("a unique substring matches, case-insensitive", async () => {
    const I = new SelectModel({ element: render(countries) })
    highlight("Ghana")

    await I.seeItemIsHighlighted("ghana")
  })

  test("whitespace is collapsed and script text is skipped", async () => {
    const I = new SelectModel({ element: render(countries) })
    highlight("Ghana")

    await I.seeItemIsHighlighted("Ghana (GH)", { exact: true })
    highlight("South")
    await I.seeItemIsHighlighted("South Africa (ZA)", { exact: true })
  })

  test("a substring matching more than one item fails at once, listing them", async () => {
    const I = new SelectModel({ element: render(countries), timeout: 5000 })
    const started = Date.now()

    const error = await I.seeItemIsHighlighted("Nige").catch((error: Error) => error)

    expect(Date.now() - started).toBeLessThan(1000)
    expect(String(error)).toContain(`item("Nige") matches 2 elements:`)
    expect(String(error)).toContain(`- "Nigeria (NG)"`)
    expect(String(error)).toContain(`- "Niger (NE)"`)
  })

  test("exact turns off substring matching", async () => {
    const I = new SelectModel({ element: render(countries), timeout: 40 })
    highlight("Ghana")

    const error = await I.seeItemIsHighlighted("Ghana", { exact: true }).catch((error: Error) => error)
    expect(String(error)).toContain("highlighted item is")
  })

  test("a RegExp is tested against the text", async () => {
    const I = new SelectModel({ element: render(countries) })
    highlight("Niger (")

    await I.seeItemIsHighlighted(/^niger \(/i)
  })
})

describe("labels", () => {
  test("aria-labelledby wins over aria-label", async () => {
    render(`
      <div>
        <span id="l1">Shipping country</span>
        <div data-select-root><button data-select-trigger aria-labelledby="l1" aria-label="Ignored"></button></div>
        <div data-select-root><button data-select-trigger aria-label="Billing country"></button></div>
      </div>`)

    await new SelectModel({ label: "Shipping country", exact: true }).focusTrigger()
    expect(document.activeElement?.getAttribute("aria-labelledby")).toBe("l1")

    const error = await new SelectModel({ label: "Ignored", timeout: 40 }).focusTrigger().catch((error: Error) => error)
    expect(String(error)).toContain("trigger not found")
  })

  test("a hidden element referenced by aria-labelledby still names", async () => {
    render(`
      <div>
        <span id="l2" hidden>Currency</span>
        <div data-select-root><button data-select-trigger aria-labelledby="l2"></button></div>
      </div>`)

    await new SelectModel({ label: "Currency" }).focusTrigger()
    expect(document.activeElement?.tagName).toBe("BUTTON")
  })

  test("a label element names its control, including the control's value", () => {
    render(`<div><label for="v">Volume <input type="number" value="7" /> percent</label><input id="v" /></div>`)
    const [snapshot] = serializeElements([document.getElementById("v")!])

    expect(snapshot.name).toBe("Volume 7 percent")
  })
})

describe("state", () => {
  test("checked reads aria-checked, and mixed", () => {
    render(
      `<div><button role="switch" aria-checked="true"></button><div role="checkbox" aria-checked="mixed"></div><button></button></div>`,
    )
    const snapshots = serializeElements(Array.from(document.body.firstElementChild!.children))

    expect(snapshots.map((el) => el.checked)).toEqual([true, "mixed", null])
  })

  test("disabled reads aria-disabled on an ancestor and disabled fieldsets", () => {
    render(`
      <div>
        <div aria-disabled="true"><button id="a"></button></div>
        <fieldset disabled><input id="b" /></fieldset>
        <button id="c"></button>
      </div>`)
    const snapshots = serializeElements(["a", "b", "c"].map((id) => document.getElementById(id)!))

    expect(snapshots.map((el) => el.disabled)).toEqual([true, true, false])
  })

  test("focus inside a shadow root counts as focus within its host's ancestors", () => {
    const host = render(`<div><div id="host"></div></div>`).querySelector("#host")!
    const shadow = host.attachShadow({ mode: "open" })
    const button = document.createElement("button")
    shadow.append(button)
    button.focus()

    const [outer] = serializeElements([document.body.firstElementChild!])
    expect(outer.focusWithin).toBe(true)
  })

  test("text and names read open shadow roots", () => {
    const host = render(`<div><div id="b" role="button"></div></div>`).querySelector("#b")!
    host.attachShadow({ mode: "open" }).innerHTML = "<span>Save</span> draft"
    const [snapshot] = serializeElements([host])

    expect(snapshot.text).toBe("Save draft")
    expect(snapshot.name).toBe("Save draft")
  })
})

describe("accessibility", () => {
  test("reports violations in the component's parts, as a failed step", async () => {
    const I = new DialogModel({
      element: render(`
        <div>
          <button data-dialog-trigger aria-controls="content">Open</button>
          <div id="content" data-dialog-content role="dialog"><button data-dialog-close-trigger></button></div>
        </div>`),
    })

    const error = await I.checkAccessibility().catch((error: Error) => error)

    expect(String(error)).toContain("Dialog › checkAccessibility() found")
    expect(String(error)).toContain("- button-name (critical)")
    expect(String(error)).toContain("✗ Dialog › checkAccessibility()")
  })

  test("passes when the parts are accessible, and skips disabled rules", async () => {
    const I = new DialogModel({
      element: render(`
        <div>
          <button data-dialog-trigger aria-controls="content">Open</button>
          <div id="content" data-dialog-content role="dialog" aria-label="Settings">
            <button data-dialog-close-trigger></button>
          </div>
        </div>`),
    })

    await I.checkAccessibility({ disableRules: ["button-name"] })
  })
})

describe("find in page", () => {
  test("fires beforematch on each item's content and removes hidden", async () => {
    render(`
      <div data-accordion-root>
        <button data-accordion-item-trigger aria-controls="a">Shipping</button>
        <div id="a" data-accordion-item-content hidden="until-found">Days</div>
        <button data-accordion-item-trigger aria-controls="b">Returns</button>
        <div id="b" data-accordion-item-content hidden="until-found">Weeks</div>
      </div>`)
    const matched: string[] = []
    document.addEventListener("beforematch", (event) => matched.push((event.target as Element).id), true)
    const I = new AccordionModel({ element: document.querySelector("[data-accordion-root]")! })

    await I.findInPage("Shipping", "Returns")

    expect(matched).toEqual(["a", "b"])
    expect(document.getElementById("a")!.hasAttribute("hidden")).toBe(false)
    expect(document.getElementById("b")!.hasAttribute("hidden")).toBe(false)
  })
})

describe("model / options", () => {
  test("model options win over configure", () => {
    configure({ timeout: 300, interactionType: "keyboard" })
    const I = new DialogModel({ element: render(closedDialog), timeout: 50 })

    expect(I.driver.options.timeout).toBe(50)
    expect(I.driver.options.interactionType).toBe("keyboard")
  })

  test("configure applies to models made before it", () => {
    const I = new DialogModel({ element: render(closedDialog) })
    configure({ timeout: 300 })

    expect(I.driver.options.timeout).toBe(300)
  })
})

describe("dom shims", () => {
  test.skipIf(navigator.userAgent.includes("Chrome"))("visible elements get a client rect, hidden ones don't", () => {
    const remove = installDomShims()
    render(`<div><button>Shown</button><div hidden><button>Hidden</button></div></div>`)
    const [shown, hidden] = document.querySelectorAll("button")

    expect(shown!.getClientRects()).toHaveLength(1)
    expect(hidden!.getClientRects()).toHaveLength(0)

    remove()
  })

  test.skipIf(navigator.userAgent.includes("Chrome"))("an animation frame runs before a short timer", async () => {
    const remove = installDomShims()
    const order: string[] = []

    requestAnimationFrame(() => order.push("frame"))
    setTimeout(() => order.push("timer"), 5)
    await new Promise((resolve) => setTimeout(resolve, 40))

    expect(order).toEqual(["frame", "timer"])
    remove()
  })

  test.skipIf(navigator.userAgent.includes("Chrome"))("elementFromPoint finds nothing instead of throwing", () => {
    const remove = installDomShims()

    expect(document.elementFromPoint(0, 0)).toBeNull()
    remove()
  })

  test.skipIf(navigator.userAgent.includes("Chrome"))("select() focuses the input, as browsers do", () => {
    const remove = installDomShims()
    const input = render(`<input value="Ark" />`) as HTMLInputElement

    input.select()

    expect(document.activeElement).toBe(input)
    remove()
  })

  test.skipIf(navigator.userAgent.includes("Chrome"))("the clipboard keeps the last text written", async () => {
    const remove = installDomShims()

    await navigator.clipboard.writeText("Nigeria")
    expect(await navigator.clipboard.readText()).toBe("Nigeria")

    remove()
  })
})

describe("segmented control", () => {
  test("reads the checked item, the value and the hidden indicator", async () => {
    const element = render(`
      <div data-segmented-control-root role="radiogroup">
        <div data-segmented-control-indicator hidden></div>
        <button data-segmented-control-item role="radio" aria-checked="false" data-state="unchecked">Day</button>
        <button data-segmented-control-item role="radio" aria-checked="true" data-state="checked">Week</button>
        <button data-segmented-control-item role="radio" aria-checked="false" data-state="unchecked" disabled data-disabled>Year</button>
        <input data-segmented-control-hidden-input value="week" hidden />
      </div>`)
    const I = new SegmentedControlModel({ element, timeout: 40 })

    await I.seeItemIsChecked("Week")
    await I.dontSeeItemIsChecked("Day")
    await I.seeValue("week")
    await I.seeItemIsDisabled("Year")
    await I.dontSeeIndicator()
    await expect(I.seeItemIsChecked("Day")).rejects.toThrow('checked item is "Week"')
  })
})

describe("driver / modifiers and unhover", () => {
  test("a key combo holds its modifiers", async () => {
    const input = render(`<input />`) as HTMLInputElement
    input.focus()
    const keys: string[] = []
    input.addEventListener("keydown", (event) => {
      if (event.key === "ArrowUp") keys.push(`${event.shiftKey ? "Shift+" : ""}${event.key}`)
    })

    await new DomDriver(input).press("Shift+ArrowUp")
    await new DomDriver(input).press("ArrowUp")

    expect(keys).toEqual(["Shift+ArrowUp", "ArrowUp"])
  })

  test("Shift+Tab moves focus backwards", async () => {
    const root = render(`<div><button id="a">A</button><button id="b">B</button></div>`)
    const b = root.querySelector<HTMLButtonElement>("#b")!
    b.focus()

    await new DomDriver(root).press("Shift+Tab")

    expect(document.activeElement?.id).toBe("a")
  })

  test("typing into an element focuses it first", async () => {
    const root = render(`<div><button>Other</button><input /></div>`)
    root.querySelector("button")!.focus()
    const field = root.querySelector("input")!

    await new DomDriver(field).type("ab", self)

    expect(document.activeElement).toBe(field)
    expect(field.value).toBe("ab")
  })

  test("paste replaces the selection", async () => {
    const field = render(`<input value="abcd" />`) as HTMLInputElement
    const events: string[] = []
    field.addEventListener("paste", (event) => events.push(`paste ${event.clipboardData?.getData("text")}`))
    field.addEventListener("input", (event) => events.push((event as InputEvent).inputType))
    field.focus()
    field.setSelectionRange(1, 3)

    await new DomDriver(field).paste("XY")

    expect(field.value).toBe("aXYd")
    expect(events).toEqual(["paste XY", "insertFromPaste"])
  })

  test("a prevented paste inserts nothing", async () => {
    const field = render(`<input value="ab" />`) as HTMLInputElement
    field.addEventListener("paste", (event) => event.preventDefault())
    field.focus()

    await new DomDriver(field).paste("XY")

    expect(field.value).toBe("ab")
  })

  test("a composition replaces its pending text until it's committed", async () => {
    const field = render(`<input value="x" />`) as HTMLInputElement
    const events: string[] = []
    field.addEventListener("compositionstart", () => events.push("start"))
    field.addEventListener("input", (event) => events.push(`input ${(event as InputEvent).isComposing}`))
    field.addEventListener("compositionend", (event) => events.push(`end ${event.data}`))
    field.focus()
    const driver = new DomDriver(field)

    await driver.setComposition("k")
    await driver.setComposition("か")
    expect(field.value).toBe("xか")

    await driver.commitComposition("カ")
    expect(field.value).toBe("xカ")
    expect(events).toEqual(["start", "input true", "input true", "input true", "end カ"])
  })

  test("keys pressed while composing belong to the input method", async () => {
    const field = render(`<input />`) as HTMLInputElement
    const composing: boolean[] = []
    field.addEventListener("keydown", (event) => composing.push(event.isComposing))
    field.focus()
    const driver = new DomDriver(field, { input: false })

    await driver.setComposition("か")
    await driver.press("a")
    expect(field.value).toBe("か")

    await driver.commitComposition("か")
    await driver.press("a")
    expect(field.value).toBe("かa")
    expect(composing).toEqual([true, false])
  })

  test.skipIf(isBrowser)("ControlOrMeta presses Control off macOS", async () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue("Win32")
    const input = render(`<input />`) as HTMLInputElement
    input.focus()
    const keys: string[] = []
    input.addEventListener("keydown", (event) => keys.push(event.ctrlKey ? "Control" : event.metaKey ? "Meta" : ""))

    await new DomDriver(input).press("ControlOrMeta+a")

    expect(keys).toEqual(["Control"])
  })

  test.skipIf(isBrowser)("ControlOrMeta presses Meta on macOS", async () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel")
    const input = render(`<input />`) as HTMLInputElement
    input.focus()
    const keys: string[] = []
    input.addEventListener("keydown", (event) => keys.push(event.ctrlKey ? "Control" : event.metaKey ? "Meta" : ""))

    await new DomDriver(input).press("ControlOrMeta+a")

    expect(keys).toEqual(["Meta"])
  })

  test.skipIf(isBrowser)("ControlOrMeta clicks with Control off macOS", async () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue("Win32")
    const button = render(`<button>Save</button>`)
    const keys: string[] = []
    button.addEventListener("click", (event) => keys.push(event.ctrlKey ? "Control" : event.metaKey ? "Meta" : ""))

    await new DomDriver(button).click(self, { interactionType: "mouse", modifiers: ["ControlOrMeta"] })

    expect(keys).toEqual(["Control"])
  })

  test.skipIf(isBrowser)("ControlOrMeta clicks with Meta on macOS", async () => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue("MacIntel")
    const button = render(`<button>Save</button>`)
    const keys: string[] = []
    button.addEventListener("click", (event) => keys.push(event.ctrlKey ? "Control" : event.metaKey ? "Meta" : ""))

    await new DomDriver(button).click(self, { interactionType: "mouse", modifiers: ["ControlOrMeta"] })

    expect(keys).toEqual(["Meta"])
  })

  test("a shortcut doesn't type its letter", async () => {
    const input = render(`<input />`) as HTMLInputElement
    input.focus()

    await new DomDriver(input).press("Control+b")

    expect(input.value).toBe("")
  })

  test("unhover moves the pointer off the element", async () => {
    const button = render(`<button>Hover</button>`)
    const driver = new DomDriver(button)
    const events: string[] = []
    button.addEventListener("pointerenter", () => events.push("enter"))
    button.addEventListener("pointerleave", () => events.push("leave"))

    await driver.hover(self)
    await driver.unhover(self)

    expect(events).toEqual(["enter", "leave"])
  })

  test.skipIf(isBrowser)("unhover doesn't fire leave on an element that isn't hovered", async () => {
    const button = render(`<button>Hover</button>`)
    const leave = vi.fn()
    button.addEventListener("pointerleave", leave)

    await new DomDriver(button).unhover(self)

    expect(leave).not.toHaveBeenCalled()
  })
})

describe("input adapter", () => {
  test.skipIf(isBrowser)("a loader's adapter drives the input", async () => {
    const click = vi.fn(async () => {})
    configure({ input: async () => ({ click, hover: vi.fn(), keyboard: vi.fn(), type: vi.fn() }) })
    const button = render(`<button>Press</button>`)

    await new DomDriver(button).click(self, { interactionType: "mouse" })

    expect(click).toHaveBeenCalledWith(button, expect.anything())
  })

  test.skipIf(isBrowser)("userEventInput types into an element without clicking it", async () => {
    configure({ input: userEventInput })
    const field = render(`<input />`) as HTMLInputElement
    const onClick = vi.fn()
    field.addEventListener("click", onClick)

    await new DomDriver(field).type("ab", self)

    expect(field.value).toBe("ab")
    expect(document.activeElement).toBe(field)
    expect(onClick).not.toHaveBeenCalled()
  })

  test.skipIf(isBrowser)("input: false on a driver wins over a configured adapter", async () => {
    const click = vi.fn(async () => {})
    configure({ input: async () => ({ click, hover: vi.fn(), keyboard: vi.fn(), type: vi.fn() }) })
    const button = render(`<button>Press</button>`)
    const onClick = vi.fn()
    button.addEventListener("click", onClick)

    await new DomDriver(button, { input: false }).click(self, { interactionType: "mouse" })

    expect(click).not.toHaveBeenCalled()
    expect(onClick).toHaveBeenCalledOnce()
  })

  test.skipIf(isBrowser)("a loader that finds no adapter falls back to built-in events", async () => {
    configure({ input: async () => undefined })
    const button = render(`<button>Press</button>`)
    const onClick = vi.fn()
    button.addEventListener("click", onClick)

    await new DomDriver(button).click(self, { interactionType: "mouse" })

    expect(onClick).toHaveBeenCalledOnce()
  })
})
