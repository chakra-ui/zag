<script lang="ts">
  import * as fileUpload from "@zag-js/file-upload"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { XIcon } from "lucide-svelte"
  import "@styles/file-upload.css"

  const id = $props.id()
  const service = useMachine(fileUpload.machine, { id })
  const api = $derived(fileUpload.connect(service, normalizeProps))
</script>

<main class="file-upload">
  <div {...api.getRootProps()}>
    <div {...api.getDropzoneProps({ disableClick: true })} data-cover="">
      {#if api.dragging}
        <p>Drop any files here to upload</p>
      {/if}
    </div>
    <div style="position: relative">
      <input {...api.getHiddenInputProps()} />
      <div class="hstack">
        <button {...api.getTriggerProps()}>Choose Files...</button>
        <button>Normal Button</button>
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
    </div>
  </div>
</main>
