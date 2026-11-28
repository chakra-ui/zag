"use client"

import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/react"
import { XIcon } from "lucide-react"
import { useId } from "react"
import "@styles/file-upload.css"

export default function Page() {
  const service = useMachine(fileUpload.machine, { id: useId() })
  const api = fileUpload.connect(service, normalizeProps)

  return (
    <main className="file-upload">
      <div {...api.getRootProps()}>
        <div {...api.getDropzoneProps({ disableClick: true })} data-cover="">
          {api.dragging && <p>Drop any files here to upload</p>}
        </div>
        <div style={{ position: "relative" }}>
          <input {...api.getHiddenInputProps()} />
          <div className="hstack">
            <button {...api.getTriggerProps()}>Choose Files...</button>
            <button>Normal Button</button>
          </div>

          <ul {...api.getItemGroupProps()}>
            {api.acceptedFiles.map((file) => {
              return (
                <li key={file.name} {...api.getItemProps({ file })}>
                  <span {...api.getItemNameProps({ file })}>{file.name}</span>
                  <span {...api.getItemSizeTextProps({ file })}>{api.getFileSize(file)}</span>
                  <button {...api.getItemRemoveTriggerProps({ file })} data-variant="ghost" data-size="sm">
                    <XIcon className="size-4" />
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </main>
  )
}
