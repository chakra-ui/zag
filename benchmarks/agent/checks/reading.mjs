// How the bridge reads names, sections and lists, on the react-zag-reading screen.
import assert from "node:assert/strict"
import { valueAt } from "./result.mjs"

export default async function ({ open, check }) {
  const view = await open({ screen: "react-zag-reading", agent: "" })
  const { page, run, list, call } = view
  const log = () => page.evaluate(() => window.__log)
  const entry = async (label) => (await list()).find((one) => one.label === label)

  await check("a field takes text, cut to its maxlength", async () => {
    const result = await run({ ref: "Short code", action: "setValue", value: "ABCDEFG" })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.equal(result.done[0], `setValue "ABCDEFG" on Short code (trimmed to the field's limit of 4 characters)`)
    assert.equal(await page.getByLabel("Short code").inputValue(), "ABCD")
    const odd = await run({ ref: "Short code", action: "setValue", value: { code: 1 } })
    assert.match(odd.error.message, /^Takes text/)
  })

  await check("secret text stays out of the names an agent reads, and a secret group's value and items", async () => {
    const all = JSON.stringify(await list())
    assert.ok(!all.includes("Ada Okafor"), "a label read its secret text")
    assert.ok(await entry("Owner"), "the field is named without its secret text")
    const set = await run({ ref: "Security question", action: "setValue", value: "First pet" })
    assert.equal(set.ok, true, JSON.stringify(set.error))
    assert.equal(valueAt(set, "Security question"), "[redacted]")
    const wrong = await run({ ref: "Security question", action: "setValue", value: "Nope" })
    assert.equal(wrong.error.message, '"Nope" isn\'t one of its items.')
  })

  await check("a fieldset's legend and a labelled section are sections a name can start with", async () => {
    const deletes = (await list()).filter((one) => one.label === "Delete")
    assert.deepEqual(
      deletes.map((one) => one.sections),
      [["Account"], ["Workspace"]],
    )
    const result = await run({ ref: "Workspace > Delete", action: "press" })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.deepEqual((await log()).deleted, ["workspace"])
  })

  await check("a component whose element has display: contents is listed when its children show", async () => {
    assert.ok(await entry("Dark mode"), "the switch isn't listed")
    const result = await run({ ref: "Dark mode", action: "setChecked", value: true })
    assert.equal(result.ok, true, JSON.stringify(result.error))
  })

  await check("a value that's also another item's label picks the value and warns", async () => {
    const result = await run({ ref: "Columns", action: "setValue", value: "2" })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.equal(valueAt(result, "Columns"), "2")
    assert.deepEqual(result.warnings, ["\"2\" is 3's value and 2's label: picked 3."])
  })

  await check("a disabled item, option or section is refused", async () => {
    const size = await run({ ref: "Size", action: "setValue", value: "XL" })
    assert.match(size.error.message, /^XL is disabled/)
    const panel = await run({ ref: "Panels", action: "open", value: "Advanced" })
    assert.match(panel.error.message, /^Advanced is disabled/)
    const basics = await run({ ref: "Panels", action: "open", value: "Basics" })
    assert.equal(basics.ok, true, JSON.stringify(basics.error))
  })

  await check("a splitter refuses to move a disabled handle, and moves the others", async () => {
    const left = await run({ ref: "Panes", action: "resize", value: { panel: "left", size: 50 } })
    assert.equal(left.error?.message, "The handle between left and middle is disabled.")
    const middle = await run({ ref: "Panes", action: "resize", value: { panel: "middle", size: 20 } })
    assert.equal(middle.ok, true, JSON.stringify(middle.error))
    const right = await run({ ref: "Panes", action: "collapse", value: "right" })
    assert.equal(right.ok, true, JSON.stringify(right.error))
  })

  await check("a popup the app keeps closed fails the step that opens it", async () => {
    const result = await run({ ref: "Region", action: "open" })
    assert.equal(result.ok, false)
    assert.equal(result.error.message, "The page kept Region closed.")
    assert.equal((await log()).regionOpened, 1)
  })

  await check("a context menu is named by its content and pressed like any menu", async () => {
    const menu = await entry("Canvas actions")
    assert.equal(menu?.kind, "menu")
    const result = await run({ ref: "Canvas actions", action: "press", value: "Paste" })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.equal((await log()).pasted, 1)
  })

  await check("a press waits for a button that shows it's busy", async () => {
    const result = await run({ ref: "Publish", action: "press" })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.equal((await log()).published, 1)
  })

  await check("a component with no name, value or action isn't listed", async () => {
    const empty = (await list()).filter((one) => !one.label && one.kind === "button")
    assert.deepEqual(empty, [])
  })

  await check("an empty component a step gives a name is listed as added", async () => {
    const result = await run({ ref: "Check status", action: "press" })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.ok(
      result.added?.some((line) => line.includes("Download report")),
      JSON.stringify(result.added),
    )
  })

  await check("find pages through a long list with offset, and needs something to look for", async () => {
    const first = await call("find", { itemsOf: "Country" })
    assert.equal(first.items.length, 50)
    assert.equal(first.more, 10)
    const next = await call("find", { itemsOf: "Country", offset: 50 })
    assert.deepEqual([next.items.length, next.items[0].label, next.more], [10, "Country 51", undefined])
    assert.match((await call("find", {})).error, /^Nothing to find/)
    assert.match((await call("find", { offset: 5 })).error, /pass itemsOf too/)
  })

  await check("inspect gives each component's element, and doesn't count as reading its value", async () => {
    const found = await page.evaluate(() =>
      window.__agent.inspect().map(({ entry, el }) => ({ label: entry.label, ref: entry.ref, tag: el.tagName })),
    )
    const code = found.find((one) => one.label === "Short code")
    assert.equal(code?.tag, "INPUT")
    assert.equal(
      await page.evaluate((ref) => window.__agent.inspect().find(({ entry }) => entry.ref === ref).el.id, code.ref),
      await page.getByLabel("Short code").getAttribute("id"),
    )
    assert.ok(found.length > (await list()).length - 1, "inspect lists what list does")

    // The user changes it after the agent's last read; inspect doesn't let the agent's stale write through
    await page.getByLabel("Short code").fill("WXYZ")
    await page.evaluate(() => window.__agent.inspect())
    const stale = await run({ ref: "Short code", action: "setValue", value: "QRST" })
    assert.equal(stale.ok, false)
    assert.match(stale.error.message, /changed since you last read it/)
    assert.equal(await page.getByLabel("Short code").inputValue(), "WXYZ")
  })

  await check("the page threw no errors", async () => assert.deepEqual(view.errors, []))
  await page.close()
}
