<script lang="ts">
  import * as fileUpload from "@zag-js/file-upload"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/file-upload.css"

  const id = $props.id()
  const service = useMachine(fileUpload.machine, { id, name: "resume" })
  const api = $derived(fileUpload.connect(service, normalizeProps))
</script>

<main class="file-upload">
  <div {...api.getRootProps()}>
    <input data-testid="input" {...api.getHiddenInputProps()} />
    <button {...api.getTriggerProps()}>Upload Resume</button>
    <span data-testid="file-name">{api.acceptedFiles[0]?.name ?? "No file chosen"}</span>
  </div>
</main>
