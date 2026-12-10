/** @jsxImportSource @solidjs/web */
// The benchmark screen in Solid, the same as react-zag.
import * as accordion from "@zag-js/accordion"
import * as dialog from "@zag-js/dialog"
import * as menu from "@zag-js/menu"
import * as select from "@zag-js/select"
import { normalizeProps, useMachine } from "@zag-js/solid"
import * as zagSwitch from "@zag-js/switch"
import * as tabs from "@zag-js/tabs"
import { Portal } from "@solidjs/web"
import { createMemo, createSignal, createUniqueId, For, Show } from "solid-js"
import { channels, initialSettings, keepPanels, type Member, save, type Settings, visibilities } from "../../settings"

const visibilityCollection = select.collection({ items: visibilities })

function Visibility(props: { value: string; onChange: (value: string) => void }) {
  const id = createUniqueId()
  const service = useMachine(select.machine, () => ({
    id,
    collection: visibilityCollection,
    value: [props.value],
    onValueChange: (details: select.ValueChangeDetails) => props.onChange(details.value[0]),
  }))
  const api = createMemo(() => select.connect(service, normalizeProps))
  return (
    <div {...api().getRootProps()} class="field">
      <label {...api().getLabelProps()}>Visibility</label>
      <div {...api().getControlProps()}>
        <button {...api().getTriggerProps()} class="trigger">
          {api().valueAsString}
        </button>
      </div>
      <Portal>
        <div {...api().getPositionerProps()}>
          <ul {...api().getContentProps()} class="popup">
            <For each={visibilityCollection.items}>
              {(item) => (
                <li {...api().getItemProps({ item })} class="item">
                  <span {...api().getItemTextProps({ item })}>{item.label}</span>
                </li>
              )}
            </For>
          </ul>
        </div>
      </Portal>
      <select {...api().getHiddenSelectProps()} />
    </div>
  )
}

function MemberActions(props: { member: Member; onToggleRole: () => void; onRemove: () => void }) {
  const service = useMachine(menu.machine, {
    id: createUniqueId(),
    onSelect: (details) => (details.value === "remove" ? props.onRemove() : props.onToggleRole()),
  })
  const api = createMemo(() => menu.connect(service, normalizeProps))
  return (
    <>
      <button {...api().getTriggerProps()} class="button" aria-label={`Actions for ${props.member.name}`}>
        ⋯
      </button>
      <Portal>
        <div {...api().getPositionerProps()}>
          <ul {...api().getContentProps()} class="popup">
            <li {...api().getItemProps({ value: "role" })} class="item">
              {props.member.role === "admin" ? "Make member" : "Make admin"}
            </li>
            <li {...api().getItemProps({ value: "remove" })} class="item">
              Remove
            </li>
          </ul>
        </div>
      </Portal>
    </>
  )
}

function NotificationSwitch(props: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  const id = createUniqueId()
  const service = useMachine(zagSwitch.machine, () => ({
    id,
    checked: props.checked,
    onCheckedChange: (details: zagSwitch.CheckedChangeDetails) => props.onChange(details.checked),
  }))
  const api = createMemo(() => zagSwitch.connect(service, normalizeProps))
  return (
    <label {...api().getRootProps()} class="choice">
      <input {...api().getHiddenInputProps()} />
      <span {...api().getControlProps()} class="switch">
        <span {...api().getThumbProps()} class="switch-thumb" />
      </span>
      <span {...api().getLabelProps()}>{props.label}</span>
    </label>
  )
}

function Notifications(props: {
  settings: Settings
  onChange: (channel: "email" | "slack", value: string, on: boolean) => void
}) {
  const service = useMachine(accordion.machine, { id: createUniqueId(), collapsible: true })
  const api = createMemo(() => accordion.connect(service, normalizeProps))
  return (
    <div {...api().getRootProps()}>
      <For each={channels}>
        {(channel) => (
          <div {...api().getItemProps({ value: channel.value })}>
            <button {...api().getItemTriggerProps({ value: channel.value })} class="button">
              {channel.label}
            </button>
            <Show when={keepPanels || api().value.includes(channel.value)}>
              <div {...api().getItemContentProps({ value: channel.value })} class="screen">
                <For each={channel.notifications}>
                  {(item) => (
                    <NotificationSwitch
                      label={item.label}
                      checked={props.settings[channel.value][item.value]}
                      onChange={(on) => props.onChange(channel.value, item.value, on)}
                    />
                  )}
                </For>
              </div>
            </Show>
          </div>
        )}
      </For>
    </div>
  )
}

function RemoveDialog(props: { member: Member | null; onClose: () => void; onConfirm: () => void }) {
  const id = createUniqueId()
  const service = useMachine(dialog.machine, () => ({
    id,
    role: "alertdialog" as const,
    open: props.member !== null,
    onOpenChange: (details: dialog.OpenChangeDetails) => !details.open && props.onClose(),
  }))
  const api = createMemo(() => dialog.connect(service, normalizeProps))
  return (
    <Show when={api().open}>
      <Portal>
        <div {...api().getBackdropProps()} class="backdrop" />
        <div {...api().getPositionerProps()}>
          <div {...api().getContentProps()} class="dialog">
            <h2 {...api().getTitleProps()}>Remove {props.member?.name}?</h2>
            <p {...api().getDescriptionProps()}>They lose access to this project right away.</p>
            <div class="row">
              <button {...api().getCloseTriggerProps()} class="button">
                Cancel
              </button>
              <button
                type="button"
                class="button"
                onClick={() => {
                  props.onConfirm()
                  api().setOpen(false)
                }}
              >
                Remove
              </button>
            </div>
          </div>
        </div>
      </Portal>
    </Show>
  )
}

function Screen() {
  const [settings, setSettings] = createSignal<Settings>(initialSettings())
  const [removing, setRemoving] = createSignal<Member | null>(null)
  const update = (patch: Partial<Settings>) => setSettings((current) => ({ ...current, ...patch }))
  const toggleRole = (id: string) =>
    update({
      members: settings().members.map((member) =>
        member.id === id ? { ...member, role: member.role === "admin" ? "member" : "admin" } : member,
      ),
    })

  const tabsService = useMachine(tabs.machine, { id: createUniqueId(), defaultValue: "general" })
  const tabsApi = createMemo(() => tabs.connect(tabsService, normalizeProps))
  const nameId = createUniqueId()

  return (
    <main class="screen">
      <h1>Project settings</h1>
      <div {...tabsApi().getRootProps()}>
        <div {...tabsApi().getListProps()} class="row" aria-label="Settings">
          <button {...tabsApi().getTriggerProps({ value: "general" })}>General</button>
          <button {...tabsApi().getTriggerProps({ value: "members" })}>Members</button>
          <button {...tabsApi().getTriggerProps({ value: "notifications" })}>Notifications</button>
        </div>

        <Show when={keepPanels || tabsApi().value === "general"}>
          <div {...tabsApi().getContentProps({ value: "general" })} class="screen">
            <div class="field">
              <label for={nameId}>Project name</label>
              <input
                id={nameId}
                value={settings().name}
                onInput={(event) => update({ name: event.currentTarget.value })}
              />
            </div>
            <Visibility value={settings().visibility} onChange={(visibility) => update({ visibility })} />
          </div>
        </Show>

        <Show when={keepPanels || tabsApi().value === "members"}>
          <div {...tabsApi().getContentProps({ value: "members" })}>
            <ul class="members">
              <For each={settings().members} keyed={(member) => member.id}>
                {(member) => (
                  <li class="row">
                    <span class="name">{member().name}</span>
                    <span>{member().role === "admin" ? "Admin" : "Member"}</span>
                    <MemberActions
                      member={member()}
                      onToggleRole={() => toggleRole(member().id)}
                      onRemove={() => setRemoving(member())}
                    />
                  </li>
                )}
              </For>
            </ul>
          </div>
        </Show>

        <Show when={keepPanels || tabsApi().value === "notifications"}>
          <div {...tabsApi().getContentProps({ value: "notifications" })}>
            <Notifications
              settings={settings()}
              onChange={(channel, value, on) => update({ [channel]: { ...settings()[channel], [value]: on } })}
            />
          </div>
        </Show>
      </div>

      <RemoveDialog
        member={removing()}
        onClose={() => setRemoving(null)}
        onConfirm={() => update({ members: settings().members.filter((member) => member.id !== removing()?.id) })}
      />

      <button type="button" class="button" onClick={() => save(settings())}>
        Save settings
      </button>
    </main>
  )
}

export { Screen }
