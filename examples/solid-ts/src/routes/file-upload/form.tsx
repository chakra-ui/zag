import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { XIcon } from "lucide-solid"
import { For, createMemo, createSignal, createUniqueId } from "solid-js"
import { serializeForm } from "@zag-js/dom-query/form"
import "@styles/file-upload-form.css"

const coverLetter = () => new File(["Dear team"], "cover-letter.txt", { type: "text/plain" })

export default function Page() {
  const defaultAcceptedFiles = [coverLetter()]
  const [submitted, setSubmitted] = createSignal<string>()

  const service = useMachine(fileUpload.machine, {
    id: createUniqueId(),
    name: "attachments",
    multiple: true,
    required: true,
    defaultAcceptedFiles,
  })
  const api = createMemo(() => fileUpload.connect(service, normalizeProps))

  return (
    <main class="file-upload file-upload-form vstack gap-4">
      <form
        class="vstack gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          const values = serializeForm(event.currentTarget)
          const files = [values.attachments ?? []].flat() as File[]
          setSubmitted(files.map((file) => file.name).join(","))
        }}
      >
        <div {...api().getRootProps()}>
          <input data-testid="input" {...api().getHiddenInputProps()} />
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
