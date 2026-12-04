import * as editable from "@zag-js/editable"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId } from "solid-js"
import "@styles/editable.css"

interface FieldProps {
  name: string
  format: (value: string) => string
}

function Field(props: FieldProps) {
  const [value, setValue] = createSignal("abc")

  const id = createUniqueId()
  const service = useMachine(editable.machine, () => ({
    id,
    getValueText: () => value(),
    onCommit(details) {
      setValue(props.format(details.text))
    },
  }))

  const api = createMemo(() => editable.connect(service, normalizeProps))

  return (
    <div data-testid={props.name}>
      <div>
        <input data-testid="input" {...api().getInputProps()} aria-label={props.name} />
        <span data-testid="preview" {...api().getPreviewProps()}>
          {value()}
        </span>
      </div>
      <output data-testid="value">{value()}</output>
    </div>
  )
}

export default function Page() {
  return (
    <main class="editable">
      <Field name="no-digits" format={(value) => value.replace(/\d/g, "")} />
      <Field name="uppercase" format={(value) => value.toUpperCase()} />
    </main>
  )
}
