"use client"

import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/react"
import { XIcon } from "lucide-react"
import { useId } from "react"
import "@styles/file-upload.css"

const sample = () => new File(["hello"], "sample.txt", { type: "text/plain" })

export default function Page() {
  const service = useMachine(fileUpload.machine, { id: useId(), multiple: true })
  const api = fileUpload.connect(service, normalizeProps)

  return (
    <main className="file-upload">
      <div className="hstack">
        <button onClick={() => api.openFilePicker()}>Open picker</button>
        <button onClick={() => api.addFiles([sample()])}>Add sample</button>
        <button onClick={() => api.clearFiles()}>Clear</button>
        <button onClick={() => api.focus()}>Focus</button>
      </div>

      <div {...api.getRootProps()}>
        <input data-testid="input" {...api.getHiddenInputProps()} />
        <button {...api.getTriggerProps()}>Choose Files</button>

        <ul {...api.getItemGroupProps()}>
          {api.acceptedFiles.map((file) => (
            <li key={file.name} {...api.getItemProps({ file })}>
              <span {...api.getItemNameProps({ file })}>{file.name}</span>
              <button {...api.getItemRemoveTriggerProps({ file })} data-variant="ghost" data-size="sm">
                <XIcon className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
