"use client"

import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import "@styles/file-upload.css"

export default function Page() {
  const service = useMachine(fileUpload.machine, { id: useId(), name: "resume" })
  const api = fileUpload.connect(service, normalizeProps)
  const [file] = api.acceptedFiles

  return (
    <main className="file-upload">
      <div {...api.getRootProps()}>
        <input data-testid="input" {...api.getHiddenInputProps()} />
        <button {...api.getTriggerProps()}>Upload Resume</button>
        <span data-testid="file-name">{file?.name ?? "No file chosen"}</span>
      </div>
    </main>
  )
}
