// What a step's arguments may be, and a step that changed nothing, on the react-zag-components screen.
import assert from "node:assert/strict"

export default async function ({ open, check }) {
  const view = await open({ screen: "react-zag-components", agent: "" })
  const { act } = view
  const fails = async (step, message) => {
    const result = await act(step)
    assert.equal(result.ok, false, `${JSON.stringify(step)} passed`)
    assert.match(result.error.message, message)
    return result
  }
  const value = async (label) => (await act({ ref: label, action: "expect", args: [null] })).error?.message

  await check("one value is refused a list, a flag or an object, and a list of one is taken as its item", async () => {
    await fails({ ref: "Plan", action: "setValue", args: ["Free", "Pro"] }, /^Takes one value, not 2/)
    await fails({ ref: "Plan", action: "setValue", args: [["Free", "Pro"]] }, /^Takes one value, not a list of 2/)
    const one = await act({ ref: "Plan", action: "setValue", args: [["Team"]] })
    assert.equal(one.ok, true, JSON.stringify(one.error))
    await fails({ ref: "Volume", action: "setValue", args: [true] }, /^Takes one number, not true/)
    await fails({ ref: "Volume", action: "setValue", args: [{ value: 40 }] }, /^Takes one number/)
    await fails({ ref: "Volume", action: "setValue", args: [40, 60] }, /^Takes one number, not 2/)
  })

  await check("a list is refused an item followed by something that isn't one", async () => {
    await fails({ ref: "Text style", action: "setValue", args: ["Bold", false] }, /^Takes a list of items/)
    await fails({ ref: "Text style", action: "setValue", args: [["Bold"], "Italic"] }, /^Takes a list of items/)
    const one = await act({ ref: "Text style", action: "setValue", args: ["Bold"] })
    assert.equal(one.ok, true, JSON.stringify(one.error))
  })

  await check("a number outside the range is refused, not clamped", async () => {
    const seats = await act({ ref: "Seats", action: "setValue", args: [5] })
    assert.equal(seats.ok, true, JSON.stringify(seats.error))
    await fails({ ref: "Volume", action: "setValue", args: [500] }, /^500 is outside 0 to 100/)
    await fails({ ref: "Seats", action: "setValue", args: [50] }, /^50 is outside 1 to 10/)
    await fails({ ref: "Rating", action: "setValue", args: [9] }, /^9 is outside 0 to 5/)
    assert.match(await value("Seats"), /^Seats is 5,/)
  })

  await check("a flag takes true or false, not anything else", async () => {
    await fails({ ref: "Mute", action: "setPressed", args: ["maybe"] }, /^Takes true or false, not "maybe"/)
  })

  await check("a set to the value it already holds passes and says so", async () => {
    const result = await act({ ref: "Seats", action: "setValue", args: [5] })
    assert.equal(result.ok, true, JSON.stringify(result.error))
    assert.deepEqual(result.done, ["Seats is already 5, so nothing changed."])
  })

  await check("a move with nowhere to go fails, and the steps after it don't run", async () => {
    const result = await act(
      { ref: "Results pages", action: "setPage", args: [5] },
      { ref: "Results pages", action: "next" },
      { ref: "Plan", action: "setValue", args: ["Free"] },
    )
    assert.equal(result.ok, false)
    assert.equal(result.error.step, 1)
    assert.match(result.error.message, /next on Results pages changed nothing\. The 1 step after it didn't run\./)
  })

  await check("a tree item with no children can't open, and one already open says so", async () => {
    await fails({ ref: "Project files", action: "expand", args: ["README.md"] }, /^README\.md has no children/)
    const opened = await act({ ref: "Project files", action: "expand", args: ["src"] })
    assert.equal(opened.ok, true, JSON.stringify(opened.error))
    const again = await act({ ref: "Project files", action: "expand", args: ["src"] })
    assert.equal(again.ok, true, JSON.stringify(again.error))
    assert.match(again.done[0], /is already/)
  })

  await check("the page threw no errors", async () => assert.deepEqual(view.errors, []))
  await view.page.close()
}
