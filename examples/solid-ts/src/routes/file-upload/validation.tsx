import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { UploadIcon, XIcon } from "lucide-solid"
import { For, createMemo, createUniqueId } from "solid-js"
import "@styles/file-upload.css"

export default function Page() {
  const service = useMachine(fileUpload.machine, {
    id: createUniqueId(),
    multiple: true,
    validate(file, { acceptedFiles }) {
      return acceptedFiles.some((other) => other.name === file.name) ? ["DUPLICATE_NAME"] : null
    },
  })
  const api = createMemo(() => fileUpload.connect(service, normalizeProps))

  return (
    <main class="file-upload">
      <div {...api().getRootProps()}>
        <input data-testid="input" {...api().getHiddenInputProps()} />
        <div {...api().getDropzoneProps()}>
          <UploadIcon class="size-5 mb-2 text-muted" />
          <span>Drag your files here</span>
          <span class="text-xs text-muted">A name already in the list is rejected</span>
        </div>
        <button {...api().getTriggerProps()}>Choose Files</button>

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

        <ul {...api().getItemGroupProps({ type: "rejected" })}>
          <For each={api().rejectedFiles}>
            {(rejection) => (
              <li {...api().getItemProps({ file: rejection.file, type: "rejected" })}>
                <span {...api().getItemNameProps({ file: rejection.file, type: "rejected" })}>
                  {rejection.file.name}
                </span>
                <span class="text-xs text-danger">{rejection.errors.join(", ")}</span>
              </li>
            )}
          </For>
        </ul>
      </div>
    </main>
  )
}
