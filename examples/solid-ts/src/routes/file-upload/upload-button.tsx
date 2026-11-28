import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createUniqueId } from "solid-js"
import "@styles/file-upload.css"

export default function Page() {
  const service = useMachine(fileUpload.machine, { id: createUniqueId(), name: "resume" })
  const api = createMemo(() => fileUpload.connect(service, normalizeProps))
  const file = () => api().acceptedFiles[0]

  return (
    <main class="file-upload">
      <div {...api().getRootProps()}>
        <input data-testid="input" {...api().getHiddenInputProps()} />
        <button {...api().getTriggerProps()}>Upload Resume</button>
        <span data-testid="file-name">{file()?.name ?? "No file chosen"}</span>
      </div>
    </main>
  )
}
