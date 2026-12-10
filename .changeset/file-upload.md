---
"@zag-js/file-upload": major
---

- **Breaking:** Rename the delete trigger to a remove trigger, since removing a file only takes it off the list.
  `npx @zag-js/codemod v2` makes these changes for you.

  ```diff
  - <button {...api.getItemDeleteTriggerProps({ file })}>Delete</button>
  + <button {...api.getItemRemoveTriggerProps({ file })}>Remove</button>
  - api.deleteFile(file)
  + api.removeFile(file)
  ```

  The part is now `data-file-upload-item-remove-trigger`, `ids.itemDeleteTrigger` is `ids.itemRemoveTrigger`, and the
  `deleteFile` and `fileDeleted` translations are `removeFile` and `fileRemoved`.

- **Breaking:** Add `multiple` to choose more than one file. `maxFiles` now only caps the list, and defaults to
  `Infinity`. Without `multiple`, a new file replaces the one there, whatever `maxFiles` is. `directory` turns on
  `multiple`.

  ```diff
  - useMachine(fileUpload.machine, { maxFiles: 5 })
  + useMachine(fileUpload.machine, { multiple: true, maxFiles: 5 })
  ```

- **Breaking:** When more files arrive than fit, keep the first ones that pass the other checks and reject only the rest
  with `TOO_MANY_FILES`. Before, the whole batch was rejected. Without `multiple`, the first file is kept.

- **Breaking:** Give each file callback one job, and pass `reason` to all of them. `onFileAccept` gets only the files
  just accepted, not the whole list. `onFileReject` fires only for new rejections. Add `onFileRemove` for files that
  leave the list. `onFileChange` runs once per change with the new lists.

  ```ts
  onFileAccept({ files, reason }) {
    // reason: "picker" | "drop" | "paste" | "remove-trigger" | "clear-trigger" | "form-reset" | "script"
    if (reason === "drop") track("files-dropped", files.length)
  }
  ```

- Add `api.focus()` to focus the trigger, or the dropzone when there's no trigger.

- **Breaking:** Replace `preventDocumentDrop` with `pageDropBehavior`, which also adds page-wide drops.

  ```diff
  - useMachine(fileUpload.machine, { preventDocumentDrop: false })
  + useMachine(fileUpload.machine, { pageDropBehavior: "allow" })
  ```

  - `"prevent"` (default): files dropped outside the dropzone are ignored, so the browser doesn't open them
  - `"accept"`: they're added, so the whole page works as a dropzone; the dropzone only shows the drag, as an overlay
  - `"allow"`: they're left to the browser

- Add `api.transformError`. When `transformFiles` fails, its files are rejected with `TRANSFORM_FAILED` instead of being
  dropped silently.

- Pass an `AbortSignal` to `transformFiles`. It aborts when the transform is superseded, cleared or unmounted.

  ```ts
  transformFiles: async (files, { signal }) => {
    const res = await fetch("/compress", { method: "POST", body: toFormData(files), signal })
    return parseFiles(res)
  }
  ```

- **Breaking:** Trim `ids` to `hiddenInput` and `label`, the only parts that used them.

- Add `api.addFiles(files)`, which checks files as if they were chosen, then adds them to the list. `api.setFiles()`
  still replaces the list.

- Add the `form` prop to link the hidden input to a form it isn't inside.

- Add the `filesRejected` translation, announced when chosen or dropped files are rejected.

- Add `data-drag-accept` and `data-drag-reject` to the root and dropzone while files are dragged over, and `dragAccept`
  and `dragReject` to their state.

  ```css
  [data-file-upload-dropzone][data-drag-accept] {
    border-color: green;
  }
  [data-file-upload-dropzone][data-drag-reject] {
    border-color: red;
  }
  ```

- Fix the form submitting no files after the picker is cancelled, and submitting a file that was rejected.

- Fix a form not submitting `defaultAcceptedFiles` until the list changed.

- Fix a form reset leaving the list as it was. It now goes back to `defaultAcceptedFiles`.

- Fix `onFileReject` not firing when the same files are rejected again.

- Fix a disabled fieldset not disabling the file upload.

- Fix `pageDropBehavior: "accept"` missing drops when another file upload on the page uses the default `"prevent"`. File
  uploads now share one listener per page for blocking stray drops, and the first one that accepts a drag takes it.

- Fix dropped files being lost when the drag ended before a dropped folder was read.

- Fix a rejected file listing the same error twice when `validate` returns a built-in one, like `FILE_EXISTS`.

- Fix drags that start in the page, like an image or a link, showing as file drags.

- Fix a file dropped on the upload's own trigger or list opening in the browser. Prevented drops now cover everything
  outside the dropzone, leave file inputs, editable fields and handled drops alone, and show the "no drop" cursor.

- Fix dropped files being lost when the browser gives no file entry for them, as in some webviews.

- Skip `.DS_Store`, `Thumbs.db` and `desktop.ini` when reading a dropped folder, and stop at 1,000 files.

- Fix file types with parameters, like `text/plain;charset=utf-8`, failing the `accept` check.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

  ```ts
  useMachine(fileUpload.machine, { id, field: fieldApi })
  ```

- Fix the hidden input's `change` reaching the form with rejected files when files were picked. The browser's own
  `input` and `change` no longer bubble; the machine fires them once the accepted files change, after the callbacks.
- Fix the hidden input keeping the old file when a file is replaced by one that differs only in type.

- Add a `hiddenInput` part to the hidden input, so it's found by its part attribute like every other part.
