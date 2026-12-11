---
"@zag-js/scheduler": minor
---

- Move and resize events on the timeline, including to another resource's lane. A disabled resource's lane takes no
  events.

- Move a focused timeline event a slot with the arrow keys, resize it with Shift, and change its resource with Up and
  Down.

- Announce moves, resizes and cancelled drags, worded by the `eventMoved`, `eventResized` and `eventEditCancelled`
  translations.

- Stack overlapping events in a timeline lane instead of drawing them over each other.

- Auto-scroll while dragging past the grid's edge, keeping the dragged event under the pointer.

- Select every slot the pointer reaches when drawing a selection, instead of rounding to the nearest slot.

- Undo a cancelled drag instead of committing it.

- Follow only the pointer that started a drag, and end drags when the window loses focus or a context menu opens.

- Fix the last pointer move before a drop being lost.

- Fix text being selected while dragging a timeline event.

- Fix a resize to the bottom of the day previewing as an empty box.
