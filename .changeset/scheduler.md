---
"@zag-js/scheduler": minor
---

- Auto-scroll while dragging past the grid's edge, and keep the dragged event under the pointer as the grid scrolls.

- Undo a cancelled drag instead of committing it.

- Fix the last pointer move before a drop being dropped.

- Follow only the pointer that started a drag, and end drags when the window loses focus or a context menu opens.

- Move and resize events on the timeline, including to another resource's lane. A disabled resource's lane takes no
  events.

- Move a focused timeline event a slot with the arrow keys, resize it with Shift, and change its resource with Up and
  Down. Arrows with Ctrl, Meta or Alt are left to the browser.

- Announce moves, resizes and cancelled drags to screen readers. Set the wording with the `eventMoved`, `eventResized`
  and `eventEditCancelled` translations.

- Select the slot pressed and every slot the pointer reaches when drawing a selection, instead of rounding to the
  nearest slot.

- Stack overlapping events in a timeline lane instead of drawing them over each other.

- Fix text being selected while dragging a timeline event.

- Fix a resize to the bottom of the day previewing as an empty box.
