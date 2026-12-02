import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { UploadIcon, XIcon } from "lucide-solid"
import { createMemo, createSignal, createUniqueId, For } from "solid-js"
import "@styles/file-upload-form.css"

// Plain form handling: validate on submit, then re-validate as files change
export default function Page() {
  const service = useMachine(fileUpload.machine, { id: createUniqueId() })
  const api = createMemo(() => fileUpload.connect(service, normalizeProps))

  const [submitted, setSubmitted] = createSignal(false)
  const error = createMemo(() => (submitted() && !api().acceptedFiles.length ? "This is required" : undefined))

  return (
    <main class="file-upload file-upload-form">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          setSubmitted(true)
          if (error()) return
          console.log({ file: api().acceptedFiles })
        }}
        style={{ width: "100%" }}
      >
        <div {...api().getRootProps()}>
          <input {...api().getHiddenInputProps()} name="file" />
          <div {...api().getDropzoneProps()}>
            <UploadIcon class="size-5 mb-2 text-muted" />
            <span>Drag your files here</span>
            <button {...api().getTriggerProps()}>Open Dialog</button>
          </div>

          <ul {...api().getItemGroupProps()}>
            <For keyed={false} each={api().acceptedFiles}>
              {(file) => (
                <li {...api().getItemProps({ file: file() })}>
                  <span {...api().getItemNameProps({ file: file() })}>{file().name}</span>
                  <span {...api().getItemSizeTextProps({ file: file() })}>{api().getFileSize(file())}</span>
                  <button {...api().getItemRemoveTriggerProps({ file: file() })} data-variant="ghost" data-size="sm">
                    <XIcon class="size-4" />
                  </button>
                </li>
              )}
            </For>
          </ul>

          <button type="submit">Submit</button>

          {error()}
        </div>
      </form>
    </main>
  )
}
