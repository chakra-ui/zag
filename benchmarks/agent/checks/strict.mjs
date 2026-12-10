// What a step's arguments may be, and a step that changed nothing, on the react-zag-components screen.
import assert from "node:assert/strict"

export default async function ({ open, check }) {
  const view = await open({ screen: "react-zag-components", agent: "" })
  const { run } = view
  const fails = async (step, message) => {
    const result = await run(step)
    assert.equal(result.ok, false, `${JSON.stringify(step)} passed`)
    assert.match(result.error.message, message)
    return result
  }
  const value = async (label) => (await run({ ref: label, action: "expect", value: null })).error?.message

  await check("one value is refused a list, a flag or an object, and a list of one is taken as its item", async () => {
    await fails({ ref: "Plan", action: "setValue", value: ["Free", "Pro"] }, /^Takes one value, not a list of 2/)
    const one = await run({ ref: "Plan", action: "setValue", value: ["Team"] })
    assert.equal(one.ok, true, JSON.stringify(one.error))
    await fails({ ref: "Volume", action: "setValue", value: true }, /^Takes one number, not true/)
    await fails({ ref: "Volume", action: "setValue", value: { value: 40 } }, /^Takes one number/)
    await fails({ ref: "Volume", action: "setValue", value: [40, 60] }, /^Takes one number, not 2/)
  })

  await check("a list is refused an item followed by something that isn't one", async () => {
    await fails({ ref: "Text style", action: "setValue", value: ["Bold", false] }, /^Takes a list of items/)
    await fails({ ref: "Text style", action: "setValue", value: [["Bold"], "Italic"] }, /^Takes a list of items/)
    const one = await run({ ref: "Text style", action: "setValue", value: "Bold" })
    assert.equal(one.ok, true, JSON.stringify(one.error))
  })

  await check("a number outside the range is refused, not clamped", async () => {
    const seats = await run({ ref: "Seats", action: "setValue", value: 5 })
    assert.equal(seats.ok, true, JSON.stringify(seats.error))
    await fails({ ref: "Volume", action: "setValue", value: 500 }, /^500 is outside 0 to 100/)
    await fails({ ref: "Seats", action: "setValue", value: 50 }, /^50 is outside 1 to 10/)
    await fails({ ref: "Rating", action: "setValue", value: 9 }, /^9 is outside 0 to 5/)
    assert.match(await value("Seats"), /^Seats is 5,/)
  })

  await check("a flag takes true or false, not anything else", async () => {
    await fails({ ref: "Mute", action: "setPressed", value: "maybe" }, /^Takes true or false, not "maybe"/)
  })

  await check("a set to the value it already holds passes and says so", async () => {
    const result = await run({ ref: "Seats", action: "setValue", value: 5 })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.deepEqual(result.done, ["Seats is already 5, so nothing changed."])
  })

  await check("a move with nowhere to go fails, and the steps after it don't run", async () => {
    const result = await run(
      { ref: "Results pages", action: "setPage", value: 5 },
      { ref: "Results pages", action: "next" },
      { ref: "Plan", action: "setValue", value: "Free" },
    )
    assert.equal(result.ok, false)
    assert.equal(result.error.step, 1)
    assert.match(result.error.message, /next on Results pages had no effect\. The 1 step after it didn't run\./)
  })

  await check("a tree item with no children can't open, and one already open says so", async () => {
    await fails({ ref: "Project files", action: "expand", value: "README.md" }, /^README\.md has no children/)
    const opened = await run({ ref: "Project files", action: "expand", value: "src" })
    assert.equal(opened.ok, true, JSON.stringify(opened.error))
    const again = await run({ ref: "Project files", action: "expand", value: "src" })
    assert.equal(again.ok, true, JSON.stringify(again.error))
    assert.match(again.done[0], /is already/)
  })

  await check("the page threw no errors", async () => assert.deepEqual(view.errors, []))
  await view.page.close()
}
