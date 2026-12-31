import * as radio from "@zag-js/radio-group"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { useId, useState } from "react"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"

const plans = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "enterprise", label: "Enterprise" },
]

export default function Page() {
  const [plan, setPlan] = useState<string | null>("free")
  const [submitted, setSubmitted] = useState("")

  const service = useMachine(radio.machine, {
    id: useId(),
    name: "plan",
    value: plan,
    onValueChange(details) {
      // Enterprise needs a sales call, so the parent refuses it
      if (details.value !== "enterprise") setPlan(details.value)
    },
  })

  const api = radio.connect(service, normalizeProps)

  return (
    <>
      <main className="radio">
        <p>Enterprise needs a sales call, so picking it is refused.</p>
        <form
          onSubmit={(e) => {
            e.preventDefault()
            setSubmitted(String(new FormData(e.currentTarget).get("plan")))
          }}
        >
          <div {...api.getRootProps()}>
            <h3 {...api.getLabelProps()}>Plan</h3>
            {plans.map((item) => (
              <label key={item.value} {...api.getItemProps({ value: item.value })}>
                <div {...api.getItemControlProps({ value: item.value })} />
                <span {...api.getItemTextProps({ value: item.value })}>{item.label}</span>
                <input {...api.getItemHiddenInputProps({ value: item.value })} />
              </label>
            ))}
          </div>
          <button type="submit">Save plan</button>
        </form>
        <output>{submitted && `Submitted: ${submitted}`}</output>
      </main>

      <Toolbar>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
