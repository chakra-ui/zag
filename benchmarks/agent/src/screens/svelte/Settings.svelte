<script lang="ts">
  import * as tabs from "@zag-js/tabs"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { initialSettings, keepPanels, type Member, save, type Settings } from "../../settings"
  import MemberActions from "./MemberActions.svelte"
  import Notifications from "./Notifications.svelte"
  import RemoveDialog from "./RemoveDialog.svelte"
  import Visibility from "./Visibility.svelte"

  let settings = $state<Settings>(initialSettings())
  let removing = $state<Member | null>(null)

  const update = (patch: Partial<Settings>) => (settings = { ...settings, ...patch })

  function toggleRole(id: string) {
    update({
      members: settings.members.map((member) =>
        member.id === id ? { ...member, role: member.role === "admin" ? "member" : "admin" } : member,
      ),
    })
  }

  function setNotification(channel: "email" | "slack", value: string, on: boolean) {
    update({ [channel]: { ...settings[channel], [value]: on } })
  }

  function removeMember() {
    update({ members: settings.members.filter((member) => member.id !== removing?.id) })
  }

  const id = $props.id()
  const tabsService = useMachine(tabs.machine, { id, defaultValue: "general" })
  const tabsApi = $derived(tabs.connect(tabsService, normalizeProps))
  const nameId = `${id}-name`
</script>

<main class="screen">
  <h1>Project settings</h1>
  <div {...tabsApi.getRootProps()}>
    <div {...tabsApi.getListProps()} class="row" aria-label="Settings">
      <button {...tabsApi.getTriggerProps({ value: "general" })}>General</button>
      <button {...tabsApi.getTriggerProps({ value: "members" })}>Members</button>
      <button {...tabsApi.getTriggerProps({ value: "notifications" })}>Notifications</button>
    </div>

    {#if keepPanels || tabsApi.value === "general"}
      <div {...tabsApi.getContentProps({ value: "general" })} class="screen">
        <div class="field">
          <label for={nameId}>Project name</label>
          <input
            id={nameId}
            value={settings.name}
            oninput={(event) => update({ name: (event.target as HTMLInputElement).value })}
          />
        </div>
        <Visibility value={settings.visibility} onChange={(visibility) => update({ visibility })} />
      </div>
    {/if}

    {#if keepPanels || tabsApi.value === "members"}
      <div {...tabsApi.getContentProps({ value: "members" })}>
        <ul class="members">
          {#each settings.members as member (member.id)}
            <li class="row">
              <span class="name">{member.name}</span>
              <span>{member.role === "admin" ? "Admin" : "Member"}</span>
              <MemberActions {member} onToggleRole={() => toggleRole(member.id)} onRemove={() => (removing = member)} />
            </li>
          {/each}
        </ul>
      </div>
    {/if}

    {#if keepPanels || tabsApi.value === "notifications"}
      <div {...tabsApi.getContentProps({ value: "notifications" })}>
        <Notifications {settings} onChange={setNotification} />
      </div>
    {/if}
  </div>

  <RemoveDialog member={removing} onClose={() => (removing = null)} onConfirm={removeMember} />

  <button type="button" class="button" onclick={() => save(settings)}>Save settings</button>
</main>
