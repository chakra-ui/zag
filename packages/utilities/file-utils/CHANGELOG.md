# @zag-js/file-utils

## 1.50.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.50.1

## 1.50.0

### Patch Changes

- [#3851](https://github.com/chakra-ui/zag/pull/3851)
  [`18f8365`](https://github.com/chakra-ui/zag/commit/18f83650e4a6516089d23af288013b951285e7b2) Thanks
  [@fazal-bhinder](https://github.com/fazal-bhinder)! - - Fix `accept` ignoring `application/*` and `font/*` in a list,
  and rejecting every file for `*/*`.
  - Fix `accept` letting in files of an unknown type when it has a blank entry, like a trailing comma.

- [#3935](https://github.com/chakra-ui/zag/pull/3935)
  [`93dd791`](https://github.com/chakra-ui/zag/commit/93dd7911a9533337b23513233647af954d613bb4) Thanks
  [@prem22k](https://github.com/prem22k)! - - Fix a file or folder that can't be read stopping the whole drop. The other
  files are now added and the dropzone leaves the dragging state.

- [`89a8d28`](https://github.com/chakra-ui/zag/commit/89a8d284550b429d01c71ddfcf2f999e40f7ea1e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add file types for `docm`, `key`, `msg`, `numbers`, `pages`,
  `pptm`, `sql`, `vcf` and `xlsm` files, used when the browser reports none.
- Updated dependencies [[`28bea6a`](https://github.com/chakra-ui/zag/commit/28bea6afa4595196bb51918ac43c466f1cc70f58)]:
  - @zag-js/i18n-utils@1.50.0

## 1.49.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.49.5

## 1.49.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.49.4

## 1.49.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.49.3

## 1.49.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.49.2

## 1.49.1

### Patch Changes

- Updated dependencies [[`0e4a9e7`](https://github.com/chakra-ui/zag/commit/0e4a9e7c72083e5d23b5311378dbdc1cec42f0d5),
  [`7ed2e03`](https://github.com/chakra-ui/zag/commit/7ed2e03fddedfc1c88edabb4939171a9dde6f54f),
  [`94028e5`](https://github.com/chakra-ui/zag/commit/94028e50976eea7c07dc400d24132ca94c6b315e)]:
  - @zag-js/i18n-utils@1.49.1

## 1.49.0

### Patch Changes

- [#3660](https://github.com/chakra-ui/zag/pull/3660)
  [`c33c380`](https://github.com/chakra-ui/zag/commit/c33c380638684c7a4edc29088426776c2712bb26) Thanks
  [@KooYS](https://github.com/KooYS)! - - Fix `relativePath` missing the `/` between nested directory names in dropped
  folders.
- Updated dependencies []:
  - @zag-js/i18n-utils@1.49.0

## 1.48.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.48.0

## 1.47.0

### Patch Changes

- [#3505](https://github.com/chakra-ui/zag/pull/3505)
  [`ff78c72`](https://github.com/chakra-ui/zag/commit/ff78c727072ba77ae3956c476886bdbd3d599a72) Thanks
  [@rjsgud49](https://github.com/rjsgud49)! - - Fix `getFileMimeType` ignoring uppercase file extensions (e.g.
  `IMG_0001.HEIC`).
- Updated dependencies []:
  - @zag-js/i18n-utils@1.47.0

## 1.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.46.0

## 1.45.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.45.0

## 1.44.0

### Patch Changes

- [`c3a98a8`](https://github.com/chakra-ui/zag/commit/c3a98a8d2129818c780f2f3eb4796e67786719b2) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix dropping a large directory freezing the tab. Duplicate
  detection compared every incoming file against every file accepted so far, and the `accept` list was re-parsed for
  every file, so a folder with tens of thousands of files took tens of seconds before `onFileAccept` or `onFileReject`
  fired. Ingesting 50,000 files now takes milliseconds.
- Updated dependencies []:
  - @zag-js/i18n-utils@1.44.0

## 1.43.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.43.3

## 1.43.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.43.2

## 1.43.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.43.1

## 1.43.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.43.0

## 1.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.42.0

## 1.41.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.41.2

## 1.41.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.41.1

## 1.41.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.41.0

## 1.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.40.0

## 1.39.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.39.1

## 1.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.39.0

## 1.38.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.38.2

## 1.38.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.38.1

## 1.38.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.38.0

## 1.37.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.37.0

## 1.36.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.36.0

## 1.35.3

### Patch Changes

- Updated dependencies [[`104b197`](https://github.com/chakra-ui/zag/commit/104b197c1976a0ef424a5340470d7b4cd83f4e83)]:
  - @zag-js/i18n-utils@1.35.3

## 1.35.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.35.2

## 1.35.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.35.1

## 1.35.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.35.0

## 1.34.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.34.1

## 1.34.0

### Patch Changes

- Updated dependencies [[`687ea36`](https://github.com/chakra-ui/zag/commit/687ea366ed0204c57686b4f581e1a4e2413b0f19)]:
  - @zag-js/i18n-utils@1.34.0

## 1.33.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.33.1

## 1.33.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.33.0

## 1.32.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.32.0

## 1.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.31.1

## 1.31.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.31.0

## 1.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.30.0

## 1.29.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.29.1

## 1.29.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.29.0

## 1.28.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.28.0

## 1.27.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.27.1

## 1.27.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.27.0

## 1.26.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.26.5

## 1.26.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.26.4

## 1.26.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.26.3

## 1.26.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.26.2

## 1.26.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.26.1

## 1.26.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.26.0

## 1.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.25.0

## 1.24.2

### Patch Changes

- Updated dependencies [[`55197c8`](https://github.com/chakra-ui/zag/commit/55197c89fa86daa10c8ac0a7f2f4726c88584211)]:
  - @zag-js/i18n-utils@1.24.2

## 1.24.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.24.1

## 1.24.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.24.0

## 1.23.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.23.0

## 1.22.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.22.1

## 1.22.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.22.0

## 1.21.9

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.21.9

## 1.21.8

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.21.8

## 1.21.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.21.7

## 1.21.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.21.6

## 1.21.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.21.5

## 1.21.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.21.4

## 1.21.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.21.3

## 1.21.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.21.2

## 1.21.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.21.1

## 1.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.21.0

## 1.20.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.20.1

## 1.20.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.20.0

## 1.19.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.19.0

## 1.18.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.18.5

## 1.18.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.18.4

## 1.18.3

### Patch Changes

- [`09b1292`](https://github.com/chakra-ui/zag/commit/09b12921e7165392ce9efa0d9dab1b4cdae6835c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where the browser might not be able to infer the mime
  type of a file due to limitations, drag source or security restrictions. When this happens, the file type is set to
  `""`.

  As a fallback in the file validation logic, we now infer the mime type from the file extension.

- Updated dependencies []:
  - @zag-js/i18n-utils@1.18.3

## 1.18.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.18.2

## 1.18.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.18.1

## 1.18.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.18.0

## 1.17.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.17.4

## 1.17.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.17.3

## 1.17.2

### Patch Changes

- Updated dependencies [[`e5fc0cd`](https://github.com/chakra-ui/zag/commit/e5fc0cde746e8baeb400f2b18acc5829941f4862)]:
  - @zag-js/i18n-utils@1.17.2

## 1.17.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.17.1

## 1.17.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.17.0

## 1.16.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.16.0

## 1.15.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.15.7

## 1.15.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.15.6

## 1.15.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.15.5

## 1.15.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.15.4

## 1.15.3

### Patch Changes

- [`ff4c244`](https://github.com/chakra-ui/zag/commit/ff4c244549019680ada2afc073102c523a428524) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve download file function to handle webview scenarios

- Updated dependencies []:
  - @zag-js/i18n-utils@1.15.3

## 1.15.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.15.2

## 1.15.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.15.1

## 1.15.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.15.0

## 1.14.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.14.0

## 1.13.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.13.1

## 1.13.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.13.0

## 1.12.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.12.4

## 1.12.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.12.3

## 1.12.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.12.2

## 1.12.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.12.1

## 1.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.12.0

## 1.11.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.11.0

## 1.10.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.10.0

## 1.9.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.9.3

## 1.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.9.2

## 1.9.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.9.1

## 1.9.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.9.0

## 1.8.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.8.2

## 1.8.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.8.1

## 1.8.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.7.0

## 1.6.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.6.2

## 1.6.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.6.1

## 1.6.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.6.0

## 1.5.0

### Patch Changes

- [`5db0d3f`](https://github.com/chakra-ui/zag/commit/5db0d3fc1827b8e6000c156466d40d3d66a44e21) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue in `downloadFile` where `name` is not considered in some
  cases.

- Updated dependencies []:
  - @zag-js/i18n-utils@1.5.0

## 1.4.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.4.0

## 1.3.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.3.3

## 1.3.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.3.1

## 1.3.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.3.0

## 1.2.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.2.1

## 1.2.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.1.0

## 1.0.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.0.2

## 1.0.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.0.1

## 1.0.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@1.0.0

## 0.82.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.82.2

## 0.82.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.82.1

## 0.82.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.82.0

## 0.81.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.81.2

## 0.81.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.81.1

## 0.81.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.81.0

## 0.80.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.80.0

## 0.79.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.79.3

## 0.79.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.79.2

## 0.79.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.79.1

## 0.79.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.79.0

## 0.78.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.78.3

## 0.78.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.78.2

## 0.78.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.78.1

## 0.78.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.78.0

## 0.77.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.77.1

## 0.77.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.77.0

## 0.76.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.76.0

## 0.75.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.75.0

## 0.74.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.74.2

## 0.74.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.74.1

## 0.74.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.74.0

## 0.73.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.73.1

## 0.73.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.73.0

## 0.72.0

### Patch Changes

- Updated dependencies [[`cdeaed6`](https://github.com/chakra-ui/zag/commit/cdeaed620f918a1684934081815e94ed76a8c388)]:
  - @zag-js/i18n-utils@0.72.0

## 0.71.0

### Minor Changes

- [`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - We no longer ship `src` files in the packages.

### Patch Changes

- Updated dependencies [[`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9)]:
  - @zag-js/i18n-utils@0.71.0

## 0.70.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.70.0

## 0.69.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.69.0

## 0.68.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.68.1

## 0.68.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.68.0

## 0.67.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.67.0

## 0.66.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.66.1

## 0.66.0

### Minor Changes

- [`e3a21a6`](https://github.com/chakra-ui/zag/commit/e3a21a6aad1b8c549bee41f410e2cf5c1e355a64) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for more file types in file upload `accept`
  intellisense

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.66.0

## 0.65.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.65.1

## 0.65.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.65.0

## 0.64.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.64.0

## 0.63.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.63.0

## 0.62.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.62.1

## 0.62.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.62.0

## 0.61.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.61.1

## 0.61.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.61.0

## 0.60.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.60.0

## 0.59.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.59.0

## 0.58.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.58.3

## 0.58.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.58.2

## 0.58.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.58.1

## 0.58.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.58.0

## 0.57.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.57.0

## 0.56.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.56.1

## 0.56.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.56.0

## 0.55.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.55.0

## 0.54.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.54.0

## 0.53.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.53.0

## 0.52.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.52.0

## 0.51.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.51.2

## 0.51.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.51.1

## 0.51.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.51.0

## 0.50.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.50.0

## 0.49.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.49.0

## 0.48.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.48.0

## 0.47.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.47.0

## 0.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.46.0

## 0.45.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.45.0

## 0.44.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.44.0

## 0.43.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.43.0

## 0.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.42.0

## 0.41.0

### Patch Changes

- Updated dependencies [[`d19851a`](https://github.com/chakra-ui/zag/commit/d19851adf36ee291b8e3284def27700864304a50)]:
  - @zag-js/i18n-utils@0.41.0

## 0.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.40.0

## 0.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.39.0

## 0.38.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.38.1

## 0.38.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.38.0

## 0.37.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.37.3

## 0.37.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.37.2

## 0.37.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/i18n-utils@0.37.1

## 0.37.0

### Minor Changes

- [`170c115`](https://github.com/chakra-ui/zag/commit/170c115afe6f1e5f5bf744508ddb98230a741391) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for `formatNumber`, `formatRelativeTime` and
  `formatBytes` functions

### Patch Changes

- Updated dependencies [[`170c115`](https://github.com/chakra-ui/zag/commit/170c115afe6f1e5f5bf744508ddb98230a741391)]:
  - @zag-js/i18n-utils@0.37.0

## 0.36.3

## 0.36.2

## 0.36.1

## 0.36.0

## 0.35.0

## 0.34.0

## 0.33.2

## 0.33.1

## 0.33.0

## 0.32.1

## 0.32.0

## 0.31.1

## 0.31.0

### Minor Changes

- [`e02fc592`](https://github.com/chakra-ui/zag/commit/e02fc59202a8a72f66de6ce63c74df492cc57664) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add support for `onFileAccept` and `onFileReject` callbacks.
  - Add support customizing `ids` and aria labels using `messages` context property.
  - **Breaking**: Update file error types
    - `TOO_MANY_FILES_REJECTION` > `TOO_MANY_FILES`
    - `TOO_LARGE` > `FILE_TOO_LARGE`
    - `TOO_SMALL` > `FILE_TOO_SMALL`

## 0.30.0

## 0.29.0

## 0.28.1

## 0.28.0

## 0.27.1

## 0.27.0

## 0.26.0

## 0.25.0

## 0.24.0

## 0.23.0

## 0.22.0

## 0.21.0

## 0.20.0
