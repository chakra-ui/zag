<script lang="ts">
  import * as fileUpload from "@zag-js/file-upload"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { UploadIcon, XIcon } from "lucide-svelte"
  import "@styles/file-upload-previews.css"
  import Preview from "./preview.svelte"

  const id = $props.id()
  const service = useMachine(fileUpload.machine, { id, multiple: true, accept: "image/*" })
  const api = $derived(fileUpload.connect(service, normalizeProps))
</script>

<main class="file-upload file-upload-previews">
  <div {...api.getRootProps()}>
    <input data-testid="input" {...api.getHiddenInputProps()} />
    <div {...api.getDropzoneProps()}>
      <UploadIcon class="size-5 mb-2 text-muted" />
      <span>Drag images here</span>
      <span class="text-xs text-muted">PNG, JPEG or GIF</span>
    </div>
    <button {...api.getTriggerProps()}>Choose Images</button>

    <ul {...api.getItemGroupProps()}>
      {#each api.acceptedFiles as file (file.name)}
        <li {...api.getItemProps({ file })}>
          <div {...api.getItemPreviewProps({ file })}>
            <Preview {api} {file} />
          </div>
          <span {...api.getItemNameProps({ file })}>{file.name}</span>
          <button {...api.getItemRemoveTriggerProps({ file })}>
            <XIcon class="size-3" />
          </button>
        </li>
      {/each}
    </ul>
  </div>
</main>
