---
"@zag-js/file-upload": major
---

- **Breaking:** Rename the delete trigger to a remove trigger. `npx @zag-js/codemod v2` makes these changes.

  ```diff
  - <button {...api.getItemDeleteTriggerProps({ file })}>Delete</button>
  + <button {...api.getItemRemoveTriggerProps({ file })}>Remove</button>
  - api.deleteFile(file)
  + api.removeFile(file)
  ```

  The part is now `data-file-upload-item-remove-trigger`, `ids.itemDeleteTrigger` is `ids.itemRemoveTrigger`, and the
  `deleteFile` and `fileDeleted` translations are `removeFile` and `fileRemoved`.

- **Breaking:** Add `multiple` to choose more than one file. `maxFiles` now only caps the list and defaults to
  `Infinity`. Without `multiple`, a new file replaces the current one. `directory` turns on `multiple`.

  ```diff
  - useMachine(fileUpload.machine, { maxFiles: 5 })
  + useMachine(fileUpload.machine, { multiple: true, maxFiles: 5 })
  ```

- **Breaking:** When more files arrive than fit, keep the first valid ones and reject only the rest with
  `TOO_MANY_FILES`, instead of rejecting the whole batch. Without `multiple`, the first file is kept.

- **Breaking:** Give each file callback one job, and pass `reason` to all of them. `onFileAccept` gets only the files
  just accepted, `onFileReject` fires only for new rejections, `onFileRemove` is new for files that leave the list, and
  `onFileChange` runs once per change. Reasons are `picker`, `drop`, `paste`, `remove-trigger`, `clear-trigger`,
  `form-reset` and `script`.

- **Breaking:** Replace `preventDocumentDrop` with `pageDropBehavior`: `"prevent"` (default) ignores files dropped
  outside the dropzone, `"accept"` adds them so the whole page works as a dropzone, and `"allow"` leaves them to the
  browser.

  ```diff
  - useMachine(fileUpload.machine, { preventDocumentDrop: false })
  + useMachine(fileUpload.machine, { pageDropBehavior: "allow" })
  ```

- **Breaking:** Trim `ids` to `hiddenInput` and `label`.

- Add `api.addFiles(files)`, which validates files as if chosen and adds them. `api.setFiles()` still replaces the list.

- Add `api.focus()` to focus the trigger, or the dropzone when there's no trigger.

- Add `api.transformError`. When `transformFiles` fails, its files are rejected with `TRANSFORM_FAILED`.

- Pass an `AbortSignal` to `transformFiles`, aborted when the transform is superseded, cleared or unmounted.

- Add the `form` prop to link the hidden input to a form it isn't inside.

- Add the `filesRejected` translation, announced when files are rejected.

- Add `data-drag-accept` and `data-drag-reject` to the root and dropzone while files are dragged over, and `dragAccept`
  and `dragReject` to their state.

- Add `field` to take a surrounding field's label, descriptions and disabled, invalid, required and read-only state.

- Add a `hiddenInput` part to the hidden input.

- Skip `.DS_Store`, `Thumbs.db` and `desktop.ini` when reading a dropped folder, and stop at 1,000 files.

- Fix the form submitting no files after the picker is cancelled, and submitting a rejected file.

- Fix the hidden input's `change` reaching the form with rejected files. The machine fires `input` and `change` once the
  accepted files change, after the callbacks.

- Fix the hidden input keeping the old file when it's replaced by one that differs only in type.

- Fix a form not submitting `defaultAcceptedFiles` until the list changed, and a form reset not restoring them.

- Fix `onFileReject` not firing when the same files are rejected again.

- Fix a disabled fieldset not disabling the file upload.

- Fix `pageDropBehavior: "accept"` missing drops when another file upload on the page uses `"prevent"`.

- Fix a file dropped on the upload's own trigger or list opening in the browser. Prevented drops leave file inputs,
  editable fields and handled drops alone, and show the "no drop" cursor.

- Fix dropped files being lost when the drag ended before a dropped folder was read, or when the browser gives no file
  entry for them.

- Fix a rejected file listing the same error twice when `validate` returns a built-in one, like `FILE_EXISTS`.

- Fix drags that start in the page, like an image or a link, showing as file drags.

- Fix file types with parameters, like `text/plain;charset=utf-8`, failing the `accept` check.
