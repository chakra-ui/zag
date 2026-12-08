// How the bridge reads names, sections and lists, on the react-zag-reading screen.
import assert from "node:assert/strict"

export default async function ({ open, check }) {
  const view = await open({ screen: "react-zag-reading", agent: "" })
  const { page, act, snapshot, call } = view
  const log = () => page.evaluate(() => window.__log)
  const entry = async (label) => (await snapshot()).find((one) => one.label === label)

  await check("a field takes text, cut to its maxlength", async () => {
    const result = await act({ ref: "Short code", action: "setValue", args: ["ABCDEFG"] })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.equal(result.done[0], 'setValue ["ABCDEFG"] on Short code (cut to its 4 characters)')
    assert.equal(await page.getByLabel("Short code").inputValue(), "ABCD")
    const odd = await act({ ref: "Short code", action: "setValue", args: [{ code: 1 }] })
    assert.match(odd.error.message, /^Takes text/)
  })

  await check("secret text stays out of the names an agent reads, and a secret group's value and items", async () => {
    const all = JSON.stringify(await snapshot())
    assert.ok(!all.includes("Ada Okafor"), "a label read its secret text")
    assert.ok(await entry("Owner"), "the field is named without its secret text")
    const set = await act({ ref: "Security question", action: "setValue", args: ["First pet"] })
    assert.equal(set.ok, true, JSON.stringify(set.error))
    assert.equal(set.values["Security question"], "[redacted]")
    const wrong = await act({ ref: "Security question", action: "setValue", args: ["Nope"] })
    assert.equal(wrong.error.message, 'No item "Nope".')
  })

  await check("a fieldset's legend and a labelled section are sections a name can start with", async () => {
    const deletes = (await snapshot()).filter((one) => one.label === "Delete")
    assert.deepEqual(
      deletes.map((one) => one.in),
      [["Account"], ["Workspace"]],
    )
    const result = await act({ ref: "Workspace > Delete", action: "press" })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.deepEqual((await log()).deleted, ["workspace"])
  })

  await check("a component whose element has display: contents is listed when its children show", async () => {
    assert.ok(await entry("Dark mode"), "the switch isn't listed")
    const result = await act({ ref: "Dark mode", action: "setChecked", args: [true] })
    assert.equal(result.ok, true, JSON.stringify(result.error))
  })

  await check("a value that's also another item's label picks the value and warns", async () => {
    const result = await act({ ref: "Columns", action: "setValue", args: ["2"] })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.equal(result.values.Columns, "2")
    assert.deepEqual(result.warnings, ["\"2\" is 3's value and 2's label: chose 3."])
  })

  await check("a disabled item, option or section is refused", async () => {
    const size = await act({ ref: "Size", action: "setValue", args: ["XL"] })
    assert.match(size.error.message, /^XL is disabled/)
    const panel = await act({ ref: "Panels", action: "open", args: ["Advanced"] })
    assert.match(panel.error.message, /^Advanced is disabled/)
    const basics = await act({ ref: "Panels", action: "open", args: ["Basics"] })
    assert.equal(basics.ok, true, JSON.stringify(basics.error))
  })

  await check("a splitter refuses to move a disabled handle, and moves the others", async () => {
    const left = await act({ ref: "Panes", action: "resize", args: ["left", 50] })
    assert.equal(left.error?.message, "The handle between left and middle is disabled.")
    const middle = await act({ ref: "Panes", action: "resize", args: ["middle", 20] })
    assert.equal(middle.ok, true, JSON.stringify(middle.error))
    const right = await act({ ref: "Panes", action: "collapse", args: ["right"] })
    assert.equal(right.ok, true, JSON.stringify(right.error))
  })

  await check("a popup the app keeps closed fails the step that opens it", async () => {
    const result = await act({ ref: "Region", action: "open" })
    assert.equal(result.ok, false)
    assert.equal(result.error.message, "The page kept Region closed.")
    assert.equal((await log()).regionOpened, 1)
  })

  await check("a context menu is named by its content and pressed like any menu", async () => {
    const menu = await entry("Canvas actions")
    assert.equal(menu?.component, "menu")
    const result = await act({ ref: "Canvas actions", action: "press", args: ["Paste"] })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.equal((await log()).pasted, 1)
  })

  await check("a press waits for a button that shows it's busy", async () => {
    const result = await act({ ref: "Publish", action: "press" })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.equal((await log()).published, 1)
  })

  await check("a component with no name, value or action isn't listed", async () => {
    const empty = (await snapshot()).filter((one) => !one.label && one.component === "button")
    assert.deepEqual(empty, [])
  })

  await check("query pages through a long list with from, and needs something to look for", async () => {
    const first = await call("query", { within: "Country" })
    assert.equal(first.items.length, 50)
    assert.equal(first.more, 10)
    const next = await call("query", { within: "Country", from: 50 })
    assert.deepEqual([next.items.length, next.items[0].label, next.more], [10, "Country 51", undefined])
    assert.match((await call("query", {})).error, /^Pass text/)
    assert.match((await call("query", { from: 5 })).error, /pass within too/)
  })

  await check("the page threw no errors", async () => assert.deepEqual(view.errors, []))
  await page.close()
}
