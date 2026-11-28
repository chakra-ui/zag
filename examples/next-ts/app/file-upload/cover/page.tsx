"use client"

import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/react"
import { FileIcon, UploadIcon, XIcon } from "lucide-react"
import { useId } from "react"
import "@styles/file-upload-cover.css"

export default function Page() {
  const service = useMachine(fileUpload.machine, { id: useId(), multiple: true, documentDropBehavior: "accept" })
  const api = fileUpload.connect(service, normalizeProps)

  return (
    <main className="file-upload-cover">
      <div {...api.getRootProps()}>
        <input data-testid="input" {...api.getHiddenInputProps()} />

        <div className="hstack justify-between">
          <span className="text-sm text-muted">Drop files anywhere on this page.</span>
          <button {...api.getTriggerProps()}>
            <UploadIcon />
            Upload files
          </button>
        </div>

        <ul {...api.getItemGroupProps()}>
          {api.acceptedFiles.map((file) => (
            <li key={file.name} {...api.getItemProps({ file })}>
              <FileIcon className="size-4 text-muted" />
              <span {...api.getItemNameProps({ file })}>{file.name}</span>
              <span {...api.getItemSizeTextProps({ file })}>{api.getFileSize(file)}</span>
              <button {...api.getItemRemoveTriggerProps({ file })} data-variant="ghost" data-size="sm">
                <XIcon className="size-4" />
              </button>
            </li>
          ))}
        </ul>

        <div {...api.getDropzoneProps()}>
          <div className="file-upload-cover-message">
            <UploadIcon className="size-4" />
            Drop to upload
          </div>
        </div>
      </div>
    </main>
  )
}
