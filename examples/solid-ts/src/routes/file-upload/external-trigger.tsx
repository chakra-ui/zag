import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { XIcon } from "lucide-solid"
import { For, createMemo, createUniqueId } from "solid-js"
import "@styles/file-upload.css"

const sample = () => new File(["hello"], "sample.txt", { type: "text/plain" })

export default function Page() {
  const service = useMachine(fileUpload.machine, { id: createUniqueId(), multiple: true })
  const api = createMemo(() => fileUpload.connect(service, normalizeProps))

  return (
    <main class="file-upload">
      <div class="hstack">
        <button onClick={() => api().openFilePicker()}>Open picker</button>
        <button onClick={() => api().addFiles([sample()])}>Add sample</button>
        <button onClick={() => api().clearFiles()}>Clear</button>
        <button onClick={() => api().focus()}>Focus</button>
      </div>

      <div {...api().getRootProps()}>
        <input data-testid="input" {...api().getHiddenInputProps()} />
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
      </div>
    </main>
  )
}
