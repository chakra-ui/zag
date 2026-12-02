"use client"

import * as fileUpload from "@zag-js/file-upload"
import { mergeProps, normalizeProps, useMachine } from "@zag-js/react"
import { UploadIcon, XIcon } from "lucide-react"
import { useId } from "react"
import { useForm } from "react-hook-form"
import "@styles/file-upload-form.css"

export default function Page() {
  const service = useMachine(fileUpload.machine, { id: useId() })

  const {
    register,
    formState: { errors },
    handleSubmit,
  } = useForm<{ file: File[] }>()

  const api = fileUpload.connect(service, normalizeProps)

  return (
    <main className="file-upload file-upload-form">
      <form
        onSubmit={handleSubmit((data) => {
          console.log(data)
        })}
        style={{ width: "100%" }}
      >
        <div {...api.getRootProps()}>
          <input
            {...mergeProps(
              api.getHiddenInputProps(),
              register("file", {
                validate: (value) => Boolean(value.length) || "This is required",
              }),
            )}
          />
          <div {...api.getDropzoneProps()}>
            <UploadIcon className="size-5 mb-2 text-muted" />
            <span>Drag your files here</span>
            <button {...api.getTriggerProps()}>Open Dialog</button>
          </div>

          <ul {...api.getItemGroupProps()}>
            {api.acceptedFiles.map((file) => (
              <li key={file.name} {...api.getItemProps({ file })}>
                <span {...api.getItemNameProps({ file })}>{file.name}</span>
                <span {...api.getItemSizeTextProps({ file })}>{api.getFileSize(file)}</span>
                <button {...api.getItemRemoveTriggerProps({ file })} data-variant="ghost" data-size="sm">
                  <XIcon className="size-4" />
                </button>
              </li>
            ))}
          </ul>

          <button type="submit">Submit</button>

          {errors?.file?.message}
        </div>
      </form>
    </main>
  )
}
