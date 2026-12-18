// Every component the bridge describes beyond the benchmark's own, on the react-zag-components screen: each is
// listed, and each action drives its machine.
import assert from "node:assert/strict"

export default async function ({ open, check }) {
  const view = await open({ screen: "react-zag-components", agent: "" })
  const { page, list } = view
  const log = () => page.evaluate(() => window.__log)
  const entryOf = async (label) => {
    const entry = (await list()).find((one) => one.label === label)
    assert.ok(entry, `${label} isn't listed`)
    return entry
  }
  const run = async (...steps) => {
    const result = await view.run(...steps)
    assert.equal(result.ok, true, JSON.stringify(result.error ?? result.rejected))
    return result
  }
  // Acts, then checks the state the component now reports.
  const expectState = async (label, steps, state) => {
    await run(...steps.map((step) => ({ ref: label, ...step })))
    const entry = await entryOf(label)
    for (const [key, value] of Object.entries(state)) assert.deepEqual(entry[key], value, `${label} ${key}`)
  }

  await check("every described component is listed, and a hidden input isn't taken for a field", async () => {
    const entries = await list()
    const kinds = new Set(entries.map((entry) => entry.kind))
    for (const kind of [
      "radio-group",
      "segmented-control",
      "autocomplete",
      "query-input",
      "scroll-picker",
      "toggle-group",
      "toggle",
      "slider",
      "angle-slider",
      "number-input",
      "pin-input",
      "password-input",
      "editable",
      "tags-input",
      "combobox",
      "listbox",
      "gridlist",
      "cascade-select",
      "date-picker",
      "date-input",
      "color-picker",
      "rating-group",
      "file-upload",
      "tree-view",
      "collapsible",
      "popover",
      "drawer",
      "floating-panel",
      "hover-card",
      "tooltip",
      "navigation-menu",
      "pagination",
      "steps",
      "carousel",
      "splitter",
      "timer",
    ]) {
      assert.ok(kinds.has(kind), `no ${kind}`)
    }
    assert.ok(
      entries.every((entry) => entry.label),
      `unnamed: ${entries.filter((entry) => !entry.label).map((e) => e.ref)}`,
    )
    assert.deepEqual(
      entries.filter((entry) => entry.kind === "field").map((entry) => entry.label),
      ["Invite link"],
      "only Zag parts, and the undescribed clipboard's input, are fields on this screen",
    )
    assert.deepEqual(view.errors, [])
  })

  await check("radio group, toggle group and toggle", async () => {
    await expectState("Plan", [{ action: "setValue", value: "Pro" }], { value: "pro" })
    await expectState(
      "Text style",
      [
        { action: "setValue", value: ["Bold", "Italic"] },
        { action: "toggle", value: "Bold" },
      ],
      { value: ["italic"] },
    )
    await expectState("Mute", [{ action: "toggle" }], { pressed: true })
  })

  await check("sliders and a number input, with a value the slider rounds reported as rejected", async () => {
    await expectState("Volume", [{ action: "setValue", value: 40 }], { value: 40 })
    const rounded = await view.run({ ref: "Volume", action: "setValue", value: 42 })
    assert.equal(rounded.ok, false)
    assert.equal(rounded.rejected[0].requested, 42)
    assert.notEqual(rounded.rejected[0].committed, 42)
    await expectState("Rotation", [{ action: "setValue", value: 90 }], { value: 90 })
    await expectState("Seats", [{ action: "setValue", value: 4 }, { action: "increment" }], { value: 5 })
  })

  await check("a number input marked invalid lists the error it shows", async () => {
    await page.getByLabel("Seats").evaluate((input) => {
      const error = document.createElement("p")
      error.id = "seats-error"
      error.textContent = "Too many seats"
      input.after(error)
      input.setAttribute("aria-invalid", "true")
      input.setAttribute("aria-errormessage", error.id)
    })
    assert.equal((await entryOf("Seats")).error, "Too many seats")
  })

  await check("a pin input, and a one-time code and a password that are filled but never read back", async () => {
    await expectState("Room code", [{ action: "setValue", value: "1234" }], { value: "1234" })
    const code = await run({ ref: "Verification code", action: "setValue", value: "9876" })
    assert.ok(!JSON.stringify(code).includes("9876"))
    assert.equal((await entryOf("Verification code")).value, "[redacted]")
    const password = await run({ ref: "New password", action: "setValue", value: "hunter3" })
    assert.ok(!JSON.stringify(password).includes("hunter3"))
    assert.ok(!JSON.stringify(await list()).includes("old-secret"))
    assert.equal(await page.getByLabel("New password").inputValue(), "hunter3")
  })

  await check("editable and tags input", async () => {
    await expectState("Board title", [{ action: "setValue", value: "Roadmap" }], { value: "Roadmap" })
    await expectState(
      "Labels",
      [
        { action: "add", value: "ui" },
        { action: "remove", value: "bug" },
      ],
      { value: ["ui"] },
    )
  })

  await check("combobox, listbox, gridlist and cascade select pick by label", async () => {
    await expectState("Fruit", [{ action: "setValue", value: "Banana" }], { value: "Banana" })
    await expectState("Office", [{ action: "setValue", value: "Oslo" }], { value: "Oslo" })
    await expectState("Mailboxes", [{ action: "setValue", value: "Archive" }], { value: "Archive" })
    await expectState("Location", [{ action: "setValue", value: "Kyoto" }], { value: "Japan / Kyoto" })
  })

  await check("dates take ISO strings, and a color takes any CSS color", async () => {
    await expectState("Due date", [{ action: "setValue", value: "2026-12-24" }], { value: "2026-12-24" })
    await expectState("Start date", [{ action: "setValue", value: "2027-01-05" }], { value: "2027-01-05" })
    assert.equal((await entryOf("Stay")).selectionMode, "range")
    const half = await view.run({ ref: "Stay", action: "setValue", value: "2027-03-12" })
    assert.equal(half.ok, false)
    assert.equal(half.error.message, 'A range takes [start, end], like ["2030-03-12", "2030-03-14"].')
    await expectState("Stay", [{ action: "setValue", value: ["2027-03-12", "2027-03-14"] }], {
      value: ["2027-03-12", "2027-03-14"],
    })
    await run({ ref: "Brand color", action: "setValue", value: "#ff0000" })
    assert.equal((await entryOf("Brand color")).value, "rgba(255, 0, 0, 1)")
  })

  await check("rating, file upload and tree view", async () => {
    await expectState("Rating", [{ action: "setValue", value: 4 }], { value: 4 })
    await run({ ref: "Add sample files", action: "press" })
    await expectState("Attachments", [{ action: "remove", value: "notes.txt" }], { value: ["photo.png"] })
    await expectState(
      "Project files",
      [
        { action: "expand", value: "src" },
        { action: "select", value: "app.tsx" },
      ],
      { value: ["src/app.tsx"], expanded: ["src"] },
    )
  })

  await check("a collapsible opens, and the field inside it can then be filled", async () => {
    await run(
      { ref: "Advanced options", action: "open" },
      { ref: "Proxy URL", action: "setValue", value: "http://proxy.local" },
    )
    assert.equal(await page.getByLabel("Proxy URL").inputValue(), "http://proxy.local")
  })

  await check("popups press their own buttons", async () => {
    // A popover opens itself to press one.
    await run({ ref: "Share link", action: "press", value: "Copy link" })
    await run({ ref: "Share link", action: "close" })
    await run({ ref: "Cart", action: "open" }, { ref: "Cart", action: "press", value: "Checkout" })
    await run({ ref: "Cart", action: "close" })
    await run({ ref: "Notes", action: "open" }, { ref: "Notes", action: "press", value: "Pin" })
    await run({ ref: "Notes", action: "close" })
    await run({ ref: "Archive", action: "press" })
    assert.deepEqual((await log()).pressed, ["copy link", "checkout", "pin", "archive"])
  })

  await check("a hover card shows what it says when opened", async () => {
    await expectState("@ada", [{ action: "open" }], { open: true })
    assert.deepEqual((await entryOf("@ada")).text, ["Ada Lovelace, first programmer"])
  })

  await check("navigation menu, pagination, steps, carousel and splitter", async () => {
    await expectState("Main", [{ action: "open", value: "Products" }], { open: "products" })
    await expectState("Main", [{ action: "close" }], { open: null })
    await expectState("Results pages", [{ action: "setPage", value: 3 }, { action: "next" }], { page: 4 })
    await expectState("Signup", [{ action: "setValue", value: "Profile" }, { action: "next" }], { value: "review" })
    await expectState("Gallery", [{ action: "scrollTo", value: 2 }], { page: 2 })
    await expectState("Layout", [{ action: "resize", value: { panel: "sidebar", size: 30 } }], { sizes: [30, 70] })
  })

  await check("a timer starts and pauses", async () => {
    await expectState("Stopwatch", [{ action: "start" }], { running: true })
    await expectState("Stopwatch", [{ action: "pause" }], { paused: true })
  })

  await check("a toast is listed with its text, and presses its action", async () => {
    const result = await run({ ref: "Delete message", action: "press" })
    assert.ok(
      result.added?.some((line) => line.includes("toast: Message deleted")),
      JSON.stringify(result.added),
    )
    await run({ ref: "Message deleted", action: "press", value: "Undo" })
    assert.ok((await log()).pressed.includes("undo"))
  })

  await check("a segmented control and a scroll picker take a value", async () => {
    await expectState("View", [{ action: "setValue", value: "Grid" }], { value: "grid" })
    await expectState("Start hour", [{ action: "setValue", value: "10" }], { value: "10" })
  })

  await check("an undescribed machine's button and read-only input are read as plain ones", async () => {
    const entries = await list()
    const copy = entries.find((entry) => entry.label === "Copy to clipboard")
    const link = entries.find((entry) => entry.label === "Invite link")
    assert.deepEqual([copy?.kind, copy?.actions], ["button", ["press"]])
    assert.deepEqual([link?.kind, link?.value, link?.actions], ["field", "https://example.com/invite", []])

    await page.context().grantPermissions(["clipboard-read", "clipboard-write"])
    await run({ ref: copy.ref, action: "press" })
    await page.waitForSelector("[data-copied]")
  })

  await check("an autocomplete takes free text or one of its suggestions", async () => {
    await expectState("City", [{ action: "setValue", value: "Paris" }], { value: "Paris" })
    await expectState("City", [{ action: "search", value: "Li" }], { items: [{ value: "Lisbon", label: "Lisbon" }] })
    await expectState("City", [{ action: "select", value: "Lisbon" }], { value: "Lisbon" })
  })

  await check("a query input takes a query and submits it", async () => {
    await expectState("Search issues", [{ action: "setValue", value: "status:open" }], { value: "status:open" })
    await run({ ref: "Search issues", action: "submit" })
    assert.ok((await log()).pressed.includes("search status:open"))
  })

  await check("a menubar's menus are menus: one opens and presses an item", async () => {
    const file = await entryOf("File")
    assert.equal(file.kind, "menu")
    await run({ ref: "File", action: "press", value: "Open file" })
    assert.ok((await log()).pressed.includes("open-file"))
  })
}
