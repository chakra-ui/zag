import { normalizeProps, useMachine } from "@zag-js/preact"
import { tagsInputControls } from "@zag-js/shared"
import * as tagsInput from "@zag-js/tags-input"
import { XIcon } from "lucide-preact"
import { useId, useState } from "preact/hooks"
import { serializeForm } from "@zag-js/dom-query/form"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import { useControls } from "../../hooks/use-controls"
import "@styles/tags-input.css"

function toDashCase(str: string) {
  return str.replace(/\s+/g, "-").toLowerCase()
}

export default function Page() {
  const controls = useControls(tagsInputControls)

  const [submitCount, setSubmitCount] = useState(0)
  const [lastSubmit, setLastSubmit] = useState<string | null>(null)

  const service = useMachine(tagsInput.machine, {
    id: useId(),
    name: "tags",
    defaultValue: ["React", "Vue"],
    ...controls.context,
  })

  const api = tagsInput.connect(service, normalizeProps)

  return (
    <>
      <main className="tags-input">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            const values = serializeForm(e.currentTarget)
            const value = [values.tags ?? []].flat().join(", ")
            setSubmitCount((c) => c + 1)
            setLastSubmit(value)
          }}
        >
          <div {...api.getRootProps()}>
            <label {...api.getLabelProps()}>Enter frameworks:</label>
            <div {...api.getControlProps()}>
              {api.value.map((value, index) => (
                <span key={`${toDashCase(value)}-tag-${index}`} {...api.getItemProps({ index, value })}>
                  <div data-testid={`${toDashCase(value)}-tag`} {...api.getItemPreviewProps({ index, value })}>
                    <span data-testid={`${toDashCase(value)}-valuetext`} {...api.getItemTextProps({ index, value })}>
                      {value}{" "}
                    </span>
                    <button
                      data-testid={`${toDashCase(value)}-close-button`}
                      {...api.getItemRemoveTriggerProps({ index, value })}
                    >
                      <XIcon />
                    </button>
                  </div>
                  <input data-testid={`${toDashCase(value)}-input`} {...api.getItemInputProps({ index, value })} />
                </span>
              ))}
              <input data-testid="input" placeholder="add tag" {...api.getInputProps()} />
              <button type="button" {...api.getClearTriggerProps()}>
                <XIcon />
              </button>
            </div>
            <input {...api.getHiddenInputProps()} />
            {api.value.map((value, index) => (
              <input key={index} {...api.getHiddenInputProps({ value })} />
            ))}
          </div>

          <div style={{ marginTop: 16 }}>
            <button type="submit">Submit</button>
          </div>
        </form>

        <section style={{ marginTop: 16 }}>
          <strong>submit count:</strong> <span data-testid="submit-count">{submitCount}</span>
          <br />
          <strong>last submitted value:</strong> <span data-testid="last-submit">{lastSubmit ?? "—"}</span>
        </section>
      </main>

      <Toolbar controls={controls.ui}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
