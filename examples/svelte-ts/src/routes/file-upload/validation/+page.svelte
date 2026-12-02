<script lang="ts">
  import * as fileUpload from "@zag-js/file-upload"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { UploadIcon, XIcon } from "lucide-svelte"
  import "@styles/file-upload.css"

  const id = $props.id()
  const service = useMachine(fileUpload.machine, {
    id,
    multiple: true,
    validate(file, { acceptedFiles }) {
      return acceptedFiles.some((other) => other.name === file.name) ? ["DUPLICATE_NAME"] : null
    },
  })
  const api = $derived(fileUpload.connect(service, normalizeProps))
</script>

<main class="file-upload">
  <div {...api.getRootProps()}>
    <input data-testid="input" {...api.getHiddenInputProps()} />
    <div {...api.getDropzoneProps()}>
      <UploadIcon class="size-5 mb-2 text-muted" />
      <span>Drag your files here</span>
      <span class="text-xs text-muted">A name already in the list is rejected</span>
    </div>
    <button {...api.getTriggerProps()}>Choose Files</button>

    <ul {...api.getItemGroupProps()}>
      {#each api.acceptedFiles as file (file.name + file.size)}
        <li {...api.getItemProps({ file })}>
          <span {...api.getItemNameProps({ file })}>{file.name}</span>
          <button {...api.getItemRemoveTriggerProps({ file })} data-variant="ghost" data-size="sm">
            <XIcon class="size-4" />
          </button>
        </li>
      {/each}
    </ul>

    <ul {...api.getItemGroupProps({ type: "rejected" })}>
      {#each api.rejectedFiles as { file, errors } (file.name + file.size)}
        <li {...api.getItemProps({ file, type: "rejected" })}>
          <span {...api.getItemNameProps({ file, type: "rejected" })}>{file.name}</span>
          <span class="text-xs text-danger">{errors.join(", ")}</span>
        </li>
      {/each}
    </ul>
  </div>
</main>
