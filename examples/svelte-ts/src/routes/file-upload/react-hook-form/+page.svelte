<script lang="ts">
  import * as fileUpload from "@zag-js/file-upload"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { UploadIcon, XIcon } from "lucide-svelte"
  import "@styles/file-upload-form.css"

  // Plain form handling: validate on submit, then re-validate as files change
  const id = $props.id()
  const service = useMachine(fileUpload.machine, { id })
  const api = $derived(fileUpload.connect(service, normalizeProps))

  let submitted = $state(false)
  const error = $derived(submitted && !api.acceptedFiles.length ? "This is required" : undefined)

  function onSubmit(event: SubmitEvent) {
    event.preventDefault()
    submitted = true
    if (!api.acceptedFiles.length) return
    console.log({ file: api.acceptedFiles })
  }
</script>

<main class="file-upload file-upload-form">
  <form style="width: 100%" onsubmit={onSubmit}>
    <div {...api.getRootProps()}>
      <input {...api.getHiddenInputProps()} name="file" />
      <div {...api.getDropzoneProps()}>
        <UploadIcon class="size-5 mb-2 text-muted" />
        <span>Drag your files here</span>
        <button {...api.getTriggerProps()}>Open Dialog</button>
      </div>

      <ul {...api.getItemGroupProps()}>
        {#each api.acceptedFiles as file (file.name)}
          <li {...api.getItemProps({ file })}>
            <span {...api.getItemNameProps({ file })}>{file.name}</span>
            <span {...api.getItemSizeTextProps({ file })}>{api.getFileSize(file)}</span>
            <button {...api.getItemRemoveTriggerProps({ file })} data-variant="ghost" data-size="sm">
              <XIcon class="size-4" />
            </button>
          </li>
        {/each}
      </ul>

      <button type="submit">Submit</button>

      {error ?? ""}
    </div>
  </form>
</main>
