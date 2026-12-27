import * as pagination from "@zag-js/pagination"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId, For } from "solid-js"
import { paginationControls, paginationData } from "@zag-js/shared"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"

export default function Page() {
  const controls = useControls(paginationControls)
  const [details, setDetails] = createSignal<pagination.PageChangeDetails>()

  const service = useMachine(
    pagination.machine,
    controls.mergeProps<pagination.Props>({
      id: createUniqueId(),
      count: paginationData.length,
      onPageChange: setDetails,
    }),
  )

  const api = createMemo(() => pagination.connect(service, normalizeProps))

  const data = () => api().slice(paginationData)

  return (
    <>
      <main class="pagination">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>FIRST NAME</th>
              <th>LAST NAME</th>
              <th>EMAIL</th>
              <th>PHONE</th>
            </tr>
          </thead>
          <tbody>
            <For each={data()}>
              {(item) => (
                <tr>
                  <td>{item.id}</td>
                  <td>{item.first_name}</td>
                  <td>{item.last_name}</td>
                  <td>{item.email}</td>
                  <td>{item.phone}</td>
                </tr>
              )}
            </For>
          </tbody>
        </table>
        {api().totalPages > 1 && (
          <nav {...api().getRootProps()}>
            <ul>
              <li>
                <button {...api().getPrevTriggerProps()}>Previous</button>
              </li>
              <For each={api().pages}>
                {(page, i) => {
                  if (page.type === "page")
                    return (
                      <li>
                        <button data-testid={`item-${page.value}`} {...api().getItemProps(page)}>
                          {page.value}
                        </button>
                      </li>
                    )
                  return (
                    <li>
                      <span {...api().getEllipsisProps({ index: i() })}>&#8230;</span>
                    </li>
                  )
                }}
              </For>
              <li>
                <button {...api().getNextTriggerProps()}>Next</button>
              </li>
            </ul>
          </nav>
        )}
        <pre data-testid="output">{JSON.stringify(details(), null, 2)}</pre>
      </main>

      <Toolbar controls={controls}>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
