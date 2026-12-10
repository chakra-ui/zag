<script lang="ts">
  import Checkbox from "#lib/components/checkbox.svelte"
  import type { CheckedState } from "@zag-js/checkbox"
  import { serializeForm } from "@zag-js/dom-query/form"
  import "@styles/checkbox.css"

  // Required by the workspace: unchecking is refused
  const usage = true
  // Answers every change with "indeterminate", like a select-all whose items can't all be selected
  let all = $state<CheckedState>(false)
  let output = $state<string | null>(null)
</script>

<main class="checkbox">
  <form
    class="vstack gap-4"
    onsubmit={(e) => {
      e.preventDefault()
      const params = new URLSearchParams(serializeForm(e.currentTarget) as Record<string, string>)
      output = params.toString() || "(no fields sent)"
    }}
  >
    <Checkbox
      name="usage"
      label="Share usage data"
      description="Required by your workspace: the parent refuses to uncheck it."
      checked={usage}
      onCheckedChange={() => {}}
    />
    <Checkbox
      name="all"
      label="Select all files"
      description="One file is locked: the parent answers with indeterminate."
      checked={all}
      onCheckedChange={() => (all = "indeterminate")}
    />
    <div class="hstack">
      <button type="submit">Submit</button>
      <span class="checkbox-description">usage: {String(usage)}, all: {String(all)}</span>
    </div>
    {#if output}
      <pre class="output" data-testid="form-output">{output}</pre>
    {/if}
  </form>
</main>
