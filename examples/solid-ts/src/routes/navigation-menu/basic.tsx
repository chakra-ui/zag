import * as navigationMenu from "@zag-js/navigation-menu"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { navigationMenuControls } from "@zag-js/shared"
import { ChevronDown } from "lucide-solid"
import { createMemo, createUniqueId, For } from "solid-js"
import { Presence } from "~/components/presence"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import { useControls } from "~/hooks/use-controls"
import "@styles/navigation-menu.css"

export default function Page() {
  const controls = useControls(navigationMenuControls)

  const service = useMachine(
    navigationMenu.machine,
    controls.mergeProps<navigationMenu.Props>({
      id: createUniqueId(),
    }),
  )

  const api = createMemo(() => navigationMenu.connect(service, normalizeProps))

  const renderLinks = (opts: { value: string; items: string[] }) => {
    const { value, items } = opts
    return (
      <For each={items}>
        {(item) => (
          <a href="#" {...api().getLinkProps({ value })}>
            {item}
          </a>
        )}
      </For>
    )
  }

  return (
    <>
      <main class="navigation-menu basic">
        <nav {...api().getRootProps()}>
          <div {...api().getListProps()}>
            <div {...api().getItemProps({ value: "products" })}>
              <button {...api().getTriggerProps({ value: "products" })}>
                Products
                <span {...api().getIndicatorProps({ type: "trigger", value: "products" })}>
                  <ChevronDown />
                </span>
              </button>
              <Presence {...api().getContentProps({ value: "products" })}>
                <Presence {...api().getIndicatorProps()}>
                  <div {...api().getArrowProps()} />
                </Presence>
                {renderLinks({
                  value: "products",
                  items: [
                    "Analytics Platform",
                    "Customer Engagement",
                    "Marketing Automation",
                    "Data Integration",
                    "Enterprise Solutions",
                    "API Documentation",
                  ],
                })}
              </Presence>
            </div>

            <div {...api().getItemProps({ value: "company" })}>
              <button {...api().getTriggerProps({ value: "company" })}>
                Company
                <span {...api().getIndicatorProps({ type: "trigger", value: "company" })}>
                  <ChevronDown />
                </span>
              </button>
              <Presence {...api().getContentProps({ value: "company" })}>
                <Presence {...api().getIndicatorProps()}>
                  <div {...api().getArrowProps()} />
                </Presence>
                {renderLinks({
                  value: "company",
                  items: ["About Us", "Leadership Team", "Careers", "Press Releases"],
                })}
              </Presence>
            </div>

            <div {...api().getItemProps({ value: "developers" })}>
              <button {...api().getTriggerProps({ value: "developers" })}>
                Developers
                <span {...api().getIndicatorProps({ type: "trigger", value: "developers" })}>
                  <ChevronDown />
                </span>
              </button>
              <Presence {...api().getContentProps({ value: "developers" })}>
                <Presence {...api().getIndicatorProps()}>
                  <div {...api().getArrowProps()} />
                </Presence>
                {renderLinks({
                  value: "developers",
                  items: ["Investors", "Partners", "Corporate Responsibility"],
                })}
              </Presence>
            </div>

            <div {...api().getItemProps({ value: "pricing" })}>
              <a href="#" {...api().getLinkProps({ value: "pricing" })}>
                Pricing
              </a>
            </div>
          </div>
        </nav>
      </main>

      <Toolbar controls={controls} viz>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
