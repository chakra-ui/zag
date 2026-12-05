<script lang="ts">
  import * as fileUpload from "@zag-js/file-upload"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { FileIcon, UploadIcon, XIcon } from "lucide-svelte"
  import "@styles/file-upload-cover.css"

  const id = $props.id()
  const service = useMachine(fileUpload.machine, { id, multiple: true, documentDropBehavior: "accept" })
  const api = $derived(fileUpload.connect(service, normalizeProps))
</script>

<main class="file-upload-cover">
  <div {...api.getRootProps()}>
    <input data-testid="input" {...api.getHiddenInputProps()} />

    <div class="hstack justify-between">
      <span class="text-sm text-muted">Drop files anywhere on this page.</span>
      <button {...api.getTriggerProps()}>
        <UploadIcon />
        Upload files
      </button>
    </div>

    <ul {...api.getItemGroupProps()}>
      {#each api.acceptedFiles as file (file.name)}
        <li {...api.getItemProps({ file })}>
          <FileIcon class="size-4 text-muted" />
          <span {...api.getItemNameProps({ file })}>{file.name}</span>
          <span {...api.getItemSizeTextProps({ file })}>{api.getFileSize(file)}</span>
          <button {...api.getItemRemoveTriggerProps({ file })} data-variant="ghost" data-size="sm">
            <XIcon class="size-4" />
          </button>
        </li>
      {/each}
    </ul>

    <div {...api.getDropzoneProps()}>
      <div class="file-upload-cover-message">
        <UploadIcon class="size-4" />
        Drop to upload
      </div>
    </div>
  </div>
</main>
