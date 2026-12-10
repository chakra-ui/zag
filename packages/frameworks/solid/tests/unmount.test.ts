import { describe, expect, test } from "vitest"
import { createMachine } from "@zag-js/core"
import { renderWithProps } from "./render"

describe("machine unmount", () => {
  test("an effect cleanup can set context when the machine unmounts", async () => {
    const machine = createMachine<any>({
      initialState: () => "open",
      context: ({ bindable }) => ({ layer: bindable(() => ({ defaultValue: "active" })) }),
      states: { open: { effects: ["trackLayer"] } },
      implementations: {
        effects: {
          trackLayer:
            ({ context }: any) =>
            () =>
              context.set("layer", "inactive"),
        },
      },
    })

    const view = await renderWithProps(machine)
    view.unmount()
    await view.flush()

    expect(view.service.context.get("layer")).toBe("inactive")
  })
})
