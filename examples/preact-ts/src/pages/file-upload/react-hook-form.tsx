import { useForm, type AnyFieldApi } from "@tanstack/preact-form"
import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { UploadIcon, XIcon } from "lucide-preact"
import { useId } from "preact/hooks"
import "@styles/file-upload-form.css"

function validateFiles({ value }: { value: File[] }) {
  return value.length ? undefined : "This is required"
}

function FileField({ fieldApi }: { fieldApi: AnyFieldApi }) {
  const service = useMachine(fileUpload.machine, {
    id: useId(),
    onFileChange: (details) => fieldApi.handleChange(details.acceptedFiles),
  })

  const api = fileUpload.connect(service, normalizeProps)

  return (
    <div {...api.getRootProps()}>
      <input {...api.getHiddenInputProps()} />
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

      {fieldApi.state.meta.errors[0]}
    </div>
  )
}

export default function Page() {
  const form = useForm({
    defaultValues: { file: [] as File[] },
    onSubmit: ({ value }) => {
      console.log(value)
    },
  })

  return (
    <main className="file-upload file-upload-form">
      <form
        style={{ width: "100%" }}
        onSubmit={(event) => {
          event.preventDefault()
          form.handleSubmit()
        }}
      >
        <form.Field name="file" validators={{ onSubmit: validateFiles }}>
          {(fieldApi) => <FileField fieldApi={fieldApi} />}
        </form.Field>
      </form>
    </main>
  )
}
