<script lang="ts">
  import * as fileUpload from "@zag-js/file-upload"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { UploadIcon, XIcon } from "lucide-svelte"
  import { serializeForm } from "@zag-js/dom-query/form"
  import "@styles/file-upload-form.css"

  let disabled = $state(false)
  let submitted = $state<string>()

  const id = $props.id()
  const service = useMachine(fileUpload.machine, { id, name: "attachments", form: "application" })
  const api = $derived(fileUpload.connect(service, normalizeProps))

  function onsubmit(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault()
    const values = serializeForm(event.currentTarget)
    const files = [values.attachments ?? []].flat() as File[]
    submitted = files.map((file) => file.name).join(",")
  }
</script>

<main class="file-upload file-upload-form vstack gap-4">
  <label>
    <input type="checkbox" bind:checked={disabled} />
    Disable fieldset
  </label>

  <fieldset class="vstack gap-4" {disabled}>
    <legend>Attachments</legend>
    <div {...api.getRootProps()}>
      <input data-testid="input" {...api.getHiddenInputProps()} />
      <div {...api.getDropzoneProps()}>
        <UploadIcon class="size-5 mb-2 text-muted" />
        <span>Drag your files here</span>
        <span class="text-xs text-muted">or click to browse</span>
      </div>
      <button {...api.getTriggerProps()}>Attach Files</button>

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
  </fieldset>

  <form id="application" {onsubmit}>
    <div class="hstack">
      <button type="submit">Send</button>
      <button type="reset">Reset</button>
    </div>
  </form>

  <output class="text-sm text-muted" data-testid="submitted">{submitted}</output>
</main>
