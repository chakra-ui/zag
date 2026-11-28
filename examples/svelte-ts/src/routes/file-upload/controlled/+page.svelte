<script lang="ts">
  import * as fileUpload from "@zag-js/file-upload"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { UploadIcon, XIcon } from "lucide-svelte"
  import { fileUploadControls } from "@zag-js/shared"
  import { useControls } from "#lib/use-controls.svelte.ts"
  import Toolbar from "#lib/components/toolbar.svelte"
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import "@styles/file-upload.css"

  const names = (files: File[]) => files.map((file) => file.name).join(",")

  const controls = useControls(fileUploadControls)

  let files = $state<File[]>([])
  let changes = $state<string[]>([])

  const id = $props.id()
  const service = useMachine(
    fileUpload.machine,
    controls.mergeProps<fileUpload.Props>(() => ({
      id,
      acceptedFiles: files,
      onFileChange(details) {
        files = details.acceptedFiles
      },
      onFileAccept(details) {
        changes = [...changes, `${details.reason} +${names(details.files)}`]
      },
      onFileRemove(details) {
        changes = [...changes, `${details.reason} -${names(details.files)}`]
      },
      onFileReject(details) {
        changes = [...changes, `${details.reason} !${names(details.files.map((item) => item.file))}`]
      },
    })),
  )

  const api = $derived(fileUpload.connect(service, normalizeProps))
</script>

<main class="file-upload">
  <div {...api.getRootProps()}>
    <input data-testid="input" {...api.getHiddenInputProps()} />
    <div {...api.getDropzoneProps()}>
      <UploadIcon class="size-5 mb-2 text-muted" />
      <span>Drag your files here</span>
      <span class="text-xs text-muted">or click to browse</span>
    </div>

    <div class="hstack">
      <button {...api.getTriggerProps()}>Choose Files...</button>
      <button {...api.getClearTriggerProps()}>Clear</button>
      <button onclick={() => (files = [])}>Reset state</button>
    </div>

    <ul {...api.getItemGroupProps()}>
      {#each api.acceptedFiles as file (file.name)}
        <li {...api.getItemProps({ file })}>
          <span {...api.getItemNameProps({ file })}>{file.name}</span>
          <button {...api.getItemRemoveTriggerProps({ file })} data-variant="ghost" data-size="sm">
            <XIcon class="size-4" />
          </button>
        </li>
      {/each}
    </ul>
  </div>

  <ol data-testid="changes">
    {#each changes as change, index (index)}
      <li>{change}</li>
    {/each}
  </ol>
</main>

<Toolbar {controls}>
  <StateVisualizer state={service} />
</Toolbar>
