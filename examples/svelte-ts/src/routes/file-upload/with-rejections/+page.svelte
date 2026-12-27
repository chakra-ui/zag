<script lang="ts">
  import * as fileUpload from "@zag-js/file-upload"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { UploadIcon, XIcon } from "lucide-svelte"
  import { fileUploadControls } from "@zag-js/shared"
  import { useControls } from "#lib/use-controls.svelte.ts"
  import Toolbar from "#lib/components/toolbar.svelte"
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import "@styles/file-upload.css"

  const controls = useControls(fileUploadControls)

  const id = $props.id()
  const service = useMachine(fileUpload.machine, {
    id,
    multiple: true,
    maxFiles: 2,
    accept: ["image/*", "font/*", "text/plain"],
    maxFileSize: 5_000_000,
  })

  const api = $derived(fileUpload.connect(service, normalizeProps))
</script>

<main class="file-upload">
  <div {...api.getRootProps()}>
    <input data-testid="input" {...api.getHiddenInputProps()} />
    <div {...api.getDropzoneProps()}>
      <UploadIcon class="size-5 mb-2 text-muted" />
      <span>Drag your files here</span>
      <span class="text-xs text-muted">Images, fonts and text files, up to 5 MB</span>
    </div>

    <button {...api.getTriggerProps()}>Choose Files...</button>

    <h4>Accepted files</h4>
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

    <h4>Rejected files</h4>
    <ul {...api.getItemGroupProps({ type: "rejected" })}>
      {#each api.rejectedFiles as { file, errors } (file.name)}
        <li {...api.getItemProps({ file, type: "rejected" })}>
          <span {...api.getItemNameProps({ file, type: "rejected" })}>{file.name}</span>
          <span class="text-xs text-danger">{errors.join(", ")}</span>
          <button {...api.getItemRemoveTriggerProps({ file, type: "rejected" })} data-variant="ghost" data-size="sm">
            <XIcon class="size-4" />
          </button>
        </li>
      {/each}
    </ul>
  </div>
</main>

<Toolbar {controls}>
  <StateVisualizer state={service} />
</Toolbar>
