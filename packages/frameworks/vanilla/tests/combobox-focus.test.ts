import { connect, machine, type Props } from "../../../machines/combobox/src"
import { normalizeProps, spreadProps, VanillaMachine } from "../src"

let container: HTMLDivElement
let outside: HTMLButtonElement
let input: HTMLInputElement
let stop: VoidFunction

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame"] })
  container = document.body.appendChild(document.createElement("div"))
  outside = container.appendChild(document.createElement("button"))
})

afterEach(() => {
  stop?.()
  container.remove()
  vi.useRealTimers()
})

function mount(props: Pick<Props, "defaultOpen" | "open" | "autoFocus">) {
  const root = container.appendChild(document.createElement("div"))
  input = root.appendChild(document.createElement("input"))
  const combobox = new VanillaMachine(machine, { id: "test", ...props })
  stop = () => combobox.stop()
  const api = connect(combobox.service, normalizeProps)
  spreadProps(root, api.getRootProps())
  spreadProps(input, api.getInputProps())
  outside.focus()
  combobox.start()
  return combobox
}

test.each([{ defaultOpen: true }, { open: true }])("mounting with %o preserves outside focus", (open) => {
  const combobox = mount(open)
  expect(combobox.service.state.hasTag("open")).toBe(true)
  vi.advanceTimersToNextFrame()
  expect(document.activeElement).toBe(outside)
})

test.each([{ defaultOpen: true }, { open: true }, {}])("mounting with %o honors autoFocus", (open) => {
  mount({ ...open, autoFocus: true })
  vi.advanceTimersToNextFrame()
  expect(document.activeElement).toBe(input)
})

test("opening after mount still focuses the input", async () => {
  const combobox = mount({})
  vi.advanceTimersToNextFrame()
  expect(document.activeElement).toBe(outside)

  combobox.send({ type: "OPEN" })
  await Promise.resolve()
  vi.advanceTimersToNextFrame()
  expect(document.activeElement).toBe(input)
})

test("stopping the machine cancels pending autofocus", () => {
  mount({ defaultOpen: true, autoFocus: true })
  stop()
  vi.advanceTimersToNextFrame()
  expect(document.activeElement).toBe(outside)
})
