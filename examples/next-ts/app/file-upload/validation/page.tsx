"use client"

import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/react"
import { UploadIcon, XIcon } from "lucide-react"
import { useId } from "react"
import "@styles/file-upload.css"

export default function Page() {
  const service = useMachine(fileUpload.machine, {
    id: useId(),
    multiple: true,
    validate(file, { acceptedFiles }) {
      return acceptedFiles.some((other) => other.name === file.name) ? ["DUPLICATE_NAME"] : null
    },
  })
  const api = fileUpload.connect(service, normalizeProps)

  return (
    <main className="file-upload">
      <div {...api.getRootProps()}>
        <input data-testid="input" {...api.getHiddenInputProps()} />
        <div {...api.getDropzoneProps()}>
          <UploadIcon className="size-5 mb-2 text-muted" />
          <span>Drag your files here</span>
          <span className="text-xs text-muted">A name already in the list is rejected</span>
        </div>
        <button {...api.getTriggerProps()}>Choose Files</button>

        <ul {...api.getItemGroupProps()}>
          {api.acceptedFiles.map((file) => (
            <li key={file.name + file.size} {...api.getItemProps({ file })}>
              <span {...api.getItemNameProps({ file })}>{file.name}</span>
              <button {...api.getItemRemoveTriggerProps({ file })} data-variant="ghost" data-size="sm">
                <XIcon className="size-4" />
              </button>
            </li>
          ))}
        </ul>

        <ul {...api.getItemGroupProps({ type: "rejected" })}>
          {api.rejectedFiles.map(({ file, errors }) => (
            <li key={file.name + file.size} {...api.getItemProps({ file, type: "rejected" })}>
              <span {...api.getItemNameProps({ file, type: "rejected" })}>{file.name}</span>
              <span className="text-xs text-danger">{errors.join(", ")}</span>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
