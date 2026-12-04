import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { UploadIcon, XIcon } from "lucide-solid"
import { For, createMemo, createSignal, createUniqueId } from "solid-js"
import { serializeForm } from "@zag-js/dom-query/form"
import "@styles/file-upload-form.css"

export default function Page() {
  const [disabled, setDisabled] = createSignal(false)
  const [submitted, setSubmitted] = createSignal<string>()

  const service = useMachine(fileUpload.machine, { id: createUniqueId(), name: "attachments", form: "application" })
  const api = createMemo(() => fileUpload.connect(service, normalizeProps))

  return (
    <main class="file-upload file-upload-form vstack gap-4">
      <label>
        <input type="checkbox" checked={disabled()} onChange={(event) => setDisabled(event.currentTarget.checked)} />
        Disable fieldset
      </label>

      <fieldset class="vstack gap-4" disabled={disabled()}>
        <legend>Attachments</legend>
        <div {...api().getRootProps()}>
          <input data-testid="input" {...api().getHiddenInputProps()} />
          <div {...api().getDropzoneProps()}>
            <UploadIcon class="size-5 mb-2 text-muted" />
            <span>Drag your files here</span>
            <span class="text-xs text-muted">or click to browse</span>
          </div>
          <button {...api().getTriggerProps()}>Attach Files</button>

          <ul {...api().getItemGroupProps()}>
            <For each={api().acceptedFiles}>
              {(file) => (
                <li {...api().getItemProps({ file })}>
                  <span {...api().getItemNameProps({ file })}>{file.name}</span>
                  <button {...api().getItemRemoveTriggerProps({ file })} data-variant="ghost" data-size="sm">
                    <XIcon class="size-4" />
                  </button>
                </li>
              )}
            </For>
          </ul>
        </div>
      </fieldset>

      <form
        id="application"
        onSubmit={(event) => {
          event.preventDefault()
          const values = serializeForm(event.currentTarget)
          const files = [values.attachments ?? []].flat() as File[]
          setSubmitted(files.map((file) => file.name).join(","))
        }}
      >
        <div class="hstack">
          <button type="submit">Send</button>
          <button type="reset">Reset</button>
        </div>
      </form>

      <output class="text-sm text-muted" data-testid="submitted">
        {submitted()}
      </output>
    </main>
  )
}
