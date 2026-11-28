import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { ArrowUpIcon, FileIcon, PaperclipIcon, XIcon } from "lucide-solid"
import { For, createMemo, createUniqueId } from "solid-js"
import "@styles/file-upload-attachments.css"

export default function Page() {
  const service = useMachine(fileUpload.machine, { id: createUniqueId(), multiple: true })
  const api = createMemo(() => fileUpload.connect(service, normalizeProps))

  return (
    <main class="file-upload-attachments">
      <div {...api().getRootProps()}>
        <input data-testid="input" {...api().getHiddenInputProps()} />
        <div {...api().getDropzoneProps({ disableClick: true })}>
          <ul {...api().getItemGroupProps()} aria-label="Attachments">
            <For each={api().acceptedFiles}>
              {(file) => (
                <li {...api().getItemProps({ file })}>
                  <FileIcon class="size-4 text-muted" />
                  <span {...api().getItemNameProps({ file })}>{file.name}</span>
                  <span {...api().getItemSizeTextProps({ file })}>{api().getFileSize(file)}</span>
                  <button {...api().getItemRemoveTriggerProps({ file })} data-variant="ghost" data-size="sm">
                    <XIcon class="size-3" />
                  </button>
                </li>
              )}
            </For>
          </ul>

          <textarea
            data-variant="ghost"
            aria-label="Message"
            placeholder="Write a message…"
            onPaste={(event) => {
              if (api().setClipboardFiles(event.clipboardData)) event.preventDefault()
            }}
          />

          <div class="hstack justify-between">
            <button {...api().getTriggerProps()} aria-label="Attach files" data-variant="ghost">
              <PaperclipIcon class="size-4" />
            </button>
            <button type="button" aria-label="Send" data-variant="solid">
              <ArrowUpIcon class="size-4" />
            </button>
          </div>
        </div>
      </div>
    </main>
  )
}
