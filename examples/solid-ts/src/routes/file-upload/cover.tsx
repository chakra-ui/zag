import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { XIcon } from "lucide-solid"
import { createMemo, createUniqueId, For, Show } from "solid-js"
import "@styles/file-upload.css"

export default function Page() {
  const service = useMachine(fileUpload.machine, { id: createUniqueId() })
  const api = createMemo(() => fileUpload.connect(service, normalizeProps))

  return (
    <main class="file-upload">
      <div {...api().getRootProps()}>
        <div {...api().getDropzoneProps({ disableClick: true })} data-cover="">
          <Show when={api().dragging}>
            <p>Drop any files here to upload</p>
          </Show>
        </div>
        <div style={{ position: "relative" }}>
          <input {...api().getHiddenInputProps()} />
          <div class="hstack">
            <button {...api().getTriggerProps()}>Choose Files...</button>
            <button>Normal Button</button>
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
        </div>
      </div>
    </main>
  )
}
