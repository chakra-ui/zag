import { expect, test } from "../../_test"
import { NestedDrawerModel } from "../../models/nested-drawer.model"

let I: NestedDrawerModel

test.describe("drawer / nested", () => {
  test.beforeEach(async ({ page }) => {
    I = new NestedDrawerModel(page)
    await I.goto()
  })

  test("drawers behind follow the drag", async () => {
    await I.openStack()
    const top = await I.getTop("Security")

    await I.drag("Advanced", 60, false)
    await expect.poll(() => I.getTop("Security")).toBeGreaterThan(top)

    await I.release()
    await I.seeTop("Security", top)
  })

  test("slides back when released, without replaying the open animation", async () => {
    await I.openStack()
    const top = await I.getTop("Advanced")

    await I.drag("Advanced", 60)
    await I.dontSeeOpenAnimation("Advanced")
    await I.seeTop("Advanced", top)
  })

  test("resizes smoothly to match a drawer opening in front", async () => {
    await I.openAccount()
    await I.openSecurity()
    const from = await I.getHeight("Security")

    const stopRecording = await I.recordHeights("Security")
    await I.openAdvanced()
    const heights = await stopRecording()

    const to = await I.getHeight("Security")
    expect(to).toBeGreaterThan(from)
    expect(heights.filter((height) => height > from && height < to).length).toBeGreaterThan(3)
  })

  test("resizes smoothly to its own height after a flick", async () => {
    await I.openAccount()
    await I.openSecurity()
    const own = await I.getHeight("Security")
    await I.openAdvanced()
    const covered = await I.getHeight("Security")

    const stopRecording = await I.recordHeights("Security")
    await I.flick("Advanced")
    await I.dontSee("Advanced")
    await I.seeUncovered("Security")
    const heights = await stopRecording()

    await I.seeHeight("Security", own)
    expect(heights.filter((height) => height > own && height < covered).length).toBeGreaterThan(3)
  })

  test("drawers behind resize straight to the height of the new front drawer", async () => {
    await I.openAccount()
    await I.openSecurity()
    const security = await I.getFrontmostHeight("Account")
    await I.openAdvanced()
    const advanced = await I.getFrontmostHeight("Account")

    const getHeights = await I.recordFrontmostHeights("Account")
    await I.close("Advanced")
    await I.seeUncovered("Security")
    expect(await getHeights()).toEqual([advanced, security])
  })

  test("grows with its content", async () => {
    await I.openStack()
    const height = await I.getHeight("Advanced")

    await I.growNotes(200)
    await expect.poll(() => I.getHeight("Advanced")).toBeGreaterThan(height)
    expect(await I.getHiddenHeight("Advanced")).toBe(0)
  })

  test("stays marked as nested open while a third drawer opens", async () => {
    await I.openAccount()
    await I.openSecurity()

    const getChanges = await I.recordNestedOpenChanges("Account")
    await I.openAdvanced()
    expect(await getChanges()).toBe(0)
  })

  test("reopens at its own height after closing while resizing", async () => {
    await I.openAccount()
    const height = await I.getHeight("Account")
    await I.openSecurity()

    await I.close("Security")
    await I.close("Account")
    await I.dontSee("Account")
    await I.seeUncovered("Account")

    await I.openAccount()
    await I.seeHeight("Account", height)
  })

  test("settles when reopened before it finished closing", async () => {
    await I.openAccount()
    const height = await I.getHeight("Account")
    await I.openSecurity()

    await I.close("Security")
    await I.close("Account")
    await I.openAccount()
    await I.seeUncovered("Account")
    await I.seeHeight("Account", height)
  })

  test("settles when styles give it another height once uncovered", async () => {
    await I.openAccount()
    await I.openSecurity()
    await I.setUncoveredHeight(260)

    await I.close("Security")
    await I.seeUncovered("Account")
    await I.seeHeight("Account", 212)
  })
})
