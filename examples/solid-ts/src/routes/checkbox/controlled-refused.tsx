import type { CheckedState } from "@zag-js/checkbox"
import { serializeForm } from "@zag-js/dom-query/form"
import { createSignal, Show } from "solid-js"
import { Checkbox } from "~/components/checkbox"
import "@styles/checkbox.css"

export default function Page() {
  // Required by the workspace: unchecking is refused
  const usage = true
  // Answers every change with "indeterminate", like a select-all whose items can't all be selected
  const [all, setAll] = createSignal<CheckedState>(false)
  const [output, setOutput] = createSignal<string | null>(null)

  return (
    <main class="checkbox">
      <form
        class="vstack gap-4"
        onSubmit={(e) => {
          e.preventDefault()
          const params = new URLSearchParams(serializeForm(e.currentTarget) as Record<string, string>)
          setOutput(params.toString() || "(no fields sent)")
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
          checked={all()}
          onCheckedChange={() => setAll("indeterminate")}
        />
        <div class="hstack">
          <button type="submit">Submit</button>
          <span class="checkbox-description">
            usage: {String(usage)}, all: {String(all())}
          </span>
        </div>
        <Show when={output()}>
          <pre class="output" data-testid="form-output">
            {output()}
          </pre>
        </Show>
      </form>
    </main>
  )
}
