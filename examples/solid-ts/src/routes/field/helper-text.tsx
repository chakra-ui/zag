import * as field from "@zag-js/field"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId, Show } from "solid-js"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import "@styles/field.css"

const TAKEN_USERNAMES = ["admin"]

const VISIBILITY_NOTES = {
  public: "Shown on your public profile.",
  private: "Only you can see this.",
}

type Visibility = keyof typeof VISIBILITY_NOTES

export default function Page() {
  const [visibility, setVisibility] = createSignal<Visibility>("public")
  const [showNote, setShowNote] = createSignal(true)

  const id = createUniqueId()
  const service = useMachine(field.machine, () => ({
    id,
    required: true,
    validationMode: "onChange" as const,
    validate({ value }: field.ValidateDetails) {
      if (TAKEN_USERNAMES.includes(value)) return "This username is taken."
    },
  }))

  const api = createMemo(() => field.connect(service, normalizeProps))

  return (
    <>
      <main class="field-page">
        <h1>Field — Helper Text</h1>
        <div class="options">
          <label>
            Visibility{" "}
            <select value={visibility()} onChange={(e) => setVisibility(e.currentTarget.value as Visibility)}>
              <option value="public">Public</option>
              <option value="private">Private</option>
            </select>
          </label>
          <label>
            <input type="checkbox" checked={showNote()} onChange={(e) => setShowNote(e.currentTarget.checked)} />
            Show visibility note
          </label>
        </div>
        <form onSubmit={(e) => e.preventDefault()}>
          <div {...api().getRootProps()}>
            <label {...api().getLabelProps()}>Username</label>
            <input {...api().getInputProps()} minlength={3} placeholder="admin is taken" />
            <span {...api().getHelperTextProps()}>Use at least 3 characters.</span>
            <Show when={showNote()}>
              <span {...api().getHelperTextProps({ value: visibility() })}>{VISIBILITY_NOTES[visibility()]}</span>
            </Show>
            <Show when={api().valid}>
              <span {...api().getHelperTextProps({ value: "success" })}>Username is available.</span>
            </Show>
            <span {...api().getErrorTextProps()}>{api().errors[0]}</span>
          </div>
          <div class="actions">
            <button type="submit">Submit</button>
            <button type="reset">Reset</button>
          </div>
        </form>
      </main>

      <Toolbar viz>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
