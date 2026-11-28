<script lang="ts">
  import * as fileUpload from "@zag-js/file-upload"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { XIcon } from "lucide-svelte"
  import "@styles/file-upload.css"

  const sample = () => new File(["hello"], "sample.txt", { type: "text/plain" })

  const id = $props.id()
  const service = useMachine(fileUpload.machine, { id, multiple: true })
  const api = $derived(fileUpload.connect(service, normalizeProps))
</script>

<main class="file-upload">
  <div class="hstack">
    <button onclick={() => api.openFilePicker()}>Open picker</button>
    <button onclick={() => api.addFiles([sample()])}>Add sample</button>
    <button onclick={() => api.clearFiles()}>Clear</button>
    <button onclick={() => api.focus()}>Focus</button>
  </div>

  <div {...api.getRootProps()}>
    <input data-testid="input" {...api.getHiddenInputProps()} />
    <button {...api.getTriggerProps()}>Choose Files</button>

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
</main>
