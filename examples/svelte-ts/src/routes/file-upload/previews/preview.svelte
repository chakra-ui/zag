<script lang="ts">
  import type * as fileUpload from "@zag-js/file-upload"
  import { untrack } from "svelte"

  const { api, file }: { api: fileUpload.Api; file: File } = $props()

  let url = $state<string>()
  $effect(() => {
    const current = file
    return untrack(() => api.createFileUrl(current, (value) => (url = value)))
  })
</script>

{#if url}
  <img {...api.getItemPreviewImageProps({ file, url })} width={48} height={48} />
{/if}
