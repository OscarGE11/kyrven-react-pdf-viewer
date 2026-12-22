<p align="center">
  <a href="https://kyrven-pdf.pages.dev">
    <img src="docs/assets/readme-banner.svg" alt="Kyrven React PDF Viewer — A Rust PDF viewer for React apps" width="100%" />
  </a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@kyrven/react-pdf-viewer"><img src="https://img.shields.io/npm/v/%40kyrven%2Freact-pdf-viewer?style=flat-square&label=npm&labelColor=17181a&color=2cff05" alt="npm version" /></a>
  <img src="https://img.shields.io/badge/React-18.2%2B%20%7C%2019-f2b866?style=flat-square&labelColor=17181a" alt="React 18.2+ and 19" />
  <img src="https://img.shields.io/badge/Engine-Hayro%20Rust%2FWASM-202225?style=flat-square&labelColor=17181a" alt="Hayro Rust and WebAssembly engine" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-202225?style=flat-square&labelColor=17181a" alt="MIT License" /></a>
</p>

<p align="center">
  <a href="https://kyrven-pdf.pages.dev">Live demo</a>
  &nbsp;·&nbsp;
  <a href="https://kyrven-pdf.pages.dev/docs/">Documentation</a>
  &nbsp;·&nbsp;
  <a href="#quick-start">Quick start</a>
  &nbsp;·&nbsp;
  <a href="#architecture">Architecture</a>
  &nbsp;·&nbsp;
  <a href="#component-api">Component API</a>
  &nbsp;·&nbsp;
  <a href="#pdf-and-image-viewer">Image viewer</a>
  &nbsp;·&nbsp;
  <a href="#self-hosted-engine-assets">Self-hosting</a>
</p>

<br />

**Kyrven** (`@kyrven/react-pdf-viewer`) is a React component for rendering PDFs and images directly in the browser. Under the hood, [Hayro](https://github.com/LaurenzV/hayro) — a precompiled Rust/WebAssembly engine — parses and rasterizes pages inside a dedicated web worker, keeping heavy document work off your main thread and local files on the user's machine.

<p align="center">
  <a href="https://kyrven-pdf.pages.dev/#playground">
    <img src="docs/assets/viewer-preview.png" alt="Kyrven PdfViewer rendering a multi-page PDF locally in dark mode with #2CFF05 accent controls" width="100%" />
  </a>
</p>

<p align="center">
  <sub>Interactive reader running Hayro WASM in the browser — <a href="https://kyrven-pdf.pages.dev/#playground">open the live playground</a> or drop a local PDF.</sub>
</p>

---

## Why Kyrven

- **Off-thread Rust rendering** — Hayro parses and rasterizes PDF pages inside a WebAssembly module worker (`pdf.worker.mjs` + `hayro.wasm`), keeping React state updates and scrolling responsive.
- **Browser-local privacy** — Pass a `File`, `Blob`, `Uint8Array`, URL string, or `URL` object. Local documents are decoded, viewed, and downloaded strictly in the browser without uploading bytes to a server.
- **PDFs and images in one API** — Use `PdfViewer` for PDFs, or `DocumentViewer` to auto-detect PDF, JPEG, PNG, WebP, and GIF (with EXIF orientation and still-frame GIFs) using the exact same toolbar.
- **Themeable, localizable, and customizable** — Supports `light`, `dark`, `system`, and `custom` hex accent themes, rotation persistence via `onRotationChange`, partial `ViewerLabels` overrides, and custom toolbar icons via `ViewerIcons`.

---

## Architecture

```mermaid
flowchart LR
  SRC["Document source<br/>URL · File · Blob · Uint8Array"] --> UI["React Component<br/>PdfViewer / DocumentViewer"]
  UI <-->|"Message channel"| WORKER["Module Web Worker<br/>pdf.worker.mjs"]
  WORKER <-->|"Rasterize page"| WASM["Hayro Engine<br/>hayro.wasm · Rust SIMD"]
  UI --> CANVAS["Canvas 2D Viewport<br/>LRU cache · 1–6 pages"]

  style SRC fill:#17181a,stroke:#2f3238,color:#ededed
  style UI fill:#17181a,stroke:#f2b866,color:#ededed
  style WORKER fill:#17181a,stroke:#2f3238,color:#ededed
  style WASM fill:#17181a,stroke:#2cff05,color:#ededed
  style CANVAS fill:#17181a,stroke:#2f3238,color:#ededed
```

1. **Source ingestion:** Remote URLs stream with a 60-second deadline and enforce `maxFileBytes` while reading; changing `src` or unmounting cancels an active download immediately. Local files stay in browser memory.
2. **Off-thread rasterization:** The worker invokes `hayro.wasm` to parse PDF streams and render page bitmaps off the main thread.
3. **Bounded canvas cache:** The React viewport keeps between 1 and 6 rendered page canvases cached (`maxCachedPages`) while supporting continuous scroll, single-page view, zoom, adaptive fit, and clockwise rotation.

---

## Quick start

Install the package in your React 18.2+ or React 19 application:

```sh
npm install @kyrven/react-pdf-viewer
```

Place a PDF at `public/invoice.pdf` and render `<PdfViewer />`:

```tsx
import { PdfViewer } from '@kyrven/react-pdf-viewer';

export default function Invoice() {
  return (
    <PdfViewer
      src="/invoice.pdf"
      options={{
        height: '75vh',
        initialZoom: 'fit-page',
        theme: 'dark',
        accentColor: '#2CFF05',
      }}
    />
  );
}
```

The main entry point uses static `new URL(..., import.meta.url)` references so Next.js and compatible bundlers emit the worker and WebAssembly binary automatically.

### Framework notes

- **Next.js App Router:** Add `'use client'` at the top of the component file that renders `PdfViewer` or `DocumentViewer` (and define any `labels` formatter functions inside that Client Component).
- **Astro:** Render the viewer inside a React island with `client:only="react"`.
- **Vite 7 development:** Exclude the package from dependency pre-bundling so Vite resolves worker and WASM URLs relative to the installed package:

```js
// vite.config.js
export default {
  optimizeDeps: {
    exclude: ['@kyrven/react-pdf-viewer'],
    include: ['react/jsx-runtime'],
  },
};
```

---

## Component API

### Props

Both `PdfViewer` and `DocumentViewer` share the same prop contract:

| Prop | Type | Description |
| --- | --- | --- |
| `src` | `string \| URL \| File \| Blob \| Uint8Array` | Required document source. Cross-origin URLs must allow CORS. |
| `options` | `ViewerOptions` | Layout, zoom, rotation, theme, toolbar, cache, and safety limits. |
| `labels` | `Partial<ViewerLabels>` | Override button text, accessibility labels, and error formatting. |
| `icons` | `ViewerIcons` | Override toolbar icons with custom React nodes (SVG, Lucide, Heroicons, text) or pass `null` to hide icons on text buttons. |
| `assetsUrl` | `string` | Base URL for self-hosted worker/WASM assets when importing from `/static`. |
| `onLoad` | `(pageCount: number) => void` | Called once the document is parsed and ready. |
| `onPageChange` | `(page: number) => void` | Called when the active page changes. |
| `onRotationChange` | `(rotation: ViewerRotation) => void` | Called when the reader rotates the document (`0 \| 90 \| 180 \| 270`). |
| `onError` | `(error: Error) => void` | Receives the original error even when a custom `labels.error` formatter is supplied. |

### `options` reference

| Option | Type | Default | Behavior |
| --- | --- | --- | --- |
| `layout` | `'continuous' \| 'single'` | `'continuous'` | Initial reading layout. Readers can switch modes from Options. |
| `initialZoom` | `number \| 'fit-width' \| 'fit-page'` | Adaptive | Zoom factor from `0.25` to `3`, or responsive fit that tracks viewport size and rotation. |
| `initialRotation` | `0 \| 90 \| 180 \| 270` | `0` | Initial clockwise rotation in degrees. |
| `height` | `string \| number` | — | Viewport height as a CSS length (e.g. `'75vh'`) or pixel number (e.g. `640`). |
| `toolbar` | `ToolbarControl[]` | All 6 controls | Visible controls: `'page'`, `'zoom'`, `'fit'`, `'rotate'`, `'settings'`, `'download'`. |
| `theme` | `'light' \| 'dark' \| 'system' \| 'custom'` | `'light'` | Appearance mode. Saved browser preference wins unless `theme: 'custom'` or `rememberTheme: false`. |
| `rememberTheme` | `boolean` | `true` | Set `false` to enforce your app's `theme` and hide reader appearance switching. |
| `accentColor` | `string` | — | Three- or six-digit hex accent (e.g. `'#2CFF05'` or `'#7464D8'`) for custom palettes. |
| `downloadName` | `string` | Source filename or `'documento.pdf'` | Filename used when saving the original document bytes. |
| `maxCachedPages` | `number` (`1`–`6`) | `6` | Maximum number of page canvases held in memory. |
| `maxFileBytes` | `number` | `64 MiB` | Lower the maximum allowed document byte size. |
| `maxPages` | `number` | `2000` | Lower the maximum allowed page count per document. |

### Customizing toolbar icons

All toolbar controls ship with built-in inline SVG icons by default. Pass partial `icons` overrides (`ViewerIcons`) to replace any slot with your own React nodes — such as icons from `lucide-react`, custom `<svg>` elements, or text — or pass `null` to hide an icon on buttons that already have text (`download`, `settings`).

Available icon slots: `previousPage`, `nextPage`, `zoomOut`, `zoomIn`, `fitWidth`, `fitPage`, `rotateLeft`, `rotateRight`, `download`, and `settings` (`fitWidth` and `fitPage` render text-only unless an icon is provided).

```tsx
import { PdfViewer } from '@kyrven/react-pdf-viewer';
import { RotateCcw, RotateCw, Download, SlidersHorizontal } from 'lucide-react';

export function CustomIconsReader({ src }: { src: string }) {
  return (
    <PdfViewer
      src={src}
      icons={{
        rotateLeft: <RotateCcw size={16} />,
        rotateRight: <RotateCw size={16} />,
        download: <Download size={16} />,
        settings: <SlidersHorizontal size={16} />,
      }}
    />
  );
}
```

### Persisting document rotation

`onRotationChange` fires whenever the reader uses a rotation control and reports the resulting clockwise angle (`0`, `90`, `180`, or `270`). To remember orientation per document across openings, save it under your application's document ID and pass it back as `options.initialRotation` on the next open (keep `initialRotation` fixed while the same document remains open):

```tsx
import { PdfViewer, type ViewerRotation } from '@kyrven/react-pdf-viewer';

export function PersistentReader({ docId, src }: { docId: string; src: string }) {
  const saved = Number(localStorage.getItem(`rotation:${docId}`));
  const initialRotation: ViewerRotation =
    saved === 90 || saved === 180 || saved === 270 ? saved : 0;

  return (
    <PdfViewer
      src={src}
      options={{ height: 640, initialRotation }}
      onRotationChange={angle => localStorage.setItem(`rotation:${docId}`, String(angle))}
    />
  );
}
```

---

## PDF and image viewer

Use `DocumentViewer` when users may open either PDFs or standard images (**JPEG, PNG, WebP, GIF**). It detects the format from the file header or MIME type, decodes images natively in the browser (respecting EXIF orientation and displaying a still frame for animated GIFs), and exposes the same zoom, rotation, fit, and original-file download controls.

```tsx
import { DocumentViewer } from '@kyrven/react-pdf-viewer';

export function AttachmentPreview({ file }: { file: File }) {
  return (
    <DocumentViewer
      src={file}
      options={{ initialZoom: 'fit-page', theme: 'light', rememberTheme: false }}
      labels={{
        openingDocument: 'Opening document…',
        downloadPdf: 'Download PDF',
        downloadImage: 'Download image',
        rotateRight: 'Rotate clockwise',
        pageImage: page => `Page ${page}`,
        error: () => 'Unable to open this file.',
      }}
    />
  );
}
```

Omitted `labels` fall back to the built-in Spanish defaults. See the [localization guide](https://kyrven-pdf.pages.dev/docs/#labels) for the complete English label set.

---

## Self-hosted engine assets

If your framework or deployment pipeline manages static assets explicitly, import from `@kyrven/react-pdf-viewer/static` and copy the worker and WASM into your public directory during install or build:

```sh
npx hayro-pdf-assets public/hayro
```

```tsx
import { PdfViewer } from '@kyrven/react-pdf-viewer/static';

export default function Reader() {
  return (
    <PdfViewer
      src="/sample.pdf"
      assetsUrl="/hayro"
      options={{ height: 640, initialZoom: 'fit-page' }}
    />
  );
}
```

Pass a different target folder to `hayro-pdf-assets` if needed, and match it in `assetsUrl`. Re-run the copy step after upgrading `@kyrven/react-pdf-viewer`.

---

## Live demo and documentation

Explore the interactive reader, upload local PDFs, and inspect the optical rasterizer on the website:

<p align="center">
  <a href="https://kyrven-pdf.pages.dev">
    <img src="docs/assets/hero-preview.png" alt="Kyrven website hero with interactive vector-to-raster optical canvas" width="100%" />
  </a>
</p>

- **Website & interactive demo:** [kyrven-pdf.pages.dev](https://kyrven-pdf.pages.dev)
- **Full documentation:** [kyrven-pdf.pages.dev/docs/](https://kyrven-pdf.pages.dev/docs/)

---

## Requirements and current scope

> [!NOTE]
> - **Browser requirements:** Module workers, WebAssembly SIMD, and Canvas 2D.
> - **Asset serving:** `hayro.wasm` must be served from the application origin with the `application/wasm` MIME type.
> - **Download & size guards:** Default limits are `64 MiB` and `2,000` pages per document, with a `60`-second download deadline. The download control saves the original unmodified file bytes.
> - **Rendering scope:** Pages are rasterized onto canvases with zoom, fit, rotation, and navigation. Text selection, in-document search, and interactive PDF forms are outside the current feature set.

---

## Contributing and maintenance

<details>
<summary><strong>Develop and package locally</strong> (Node.js 22.13+)</summary>

<br />

From the repository root:

```sh
npm ci
npm run build
npm pack
```

- React component and TypeScript adapter: [`src/viewer/`](src/viewer/)
- Rust adapter and pinned Hayro crate: [`engine/src/lib.rs`](engine/src/lib.rs), [`engine/Cargo.toml`](engine/Cargo.toml)
- Module worker: [`engine/web/pdf.worker.mjs`](engine/web/pdf.worker.mjs)

The npm build copies the checked-in binary from `engine/prebuilt/hayro.wasm` into `dist-lib/engine/`. Contributors working only on React do not need a Rust toolchain.

</details>

<details>
<summary><strong>Rebuild the Rust / WebAssembly engine</strong></summary>

<br />

After changing Rust code or dependencies, install the `wasm32-unknown-unknown` target and put [Binaryen's `wasm-opt`](https://github.com/WebAssembly/binaryen/releases/tag/version_132) on your `PATH` (the checked-in binary was optimized with version 132; set `WASM_OPT` to specify an executable):

```sh
rustup target add wasm32-unknown-unknown
npm run build:engine
npm pack
```

Commit the regenerated binary alongside source changes and review dependency inventories and third-party notices when updating `Cargo.lock`.

</details>

<details>
<summary><strong>Publish a release to npm</strong></summary>

<br />

1. Start from an up-to-date `main` branch and choose the next semver version. If Rust code changed, rebuild and include the updated WASM binary.
2. Install dependencies, bump the version, and run `npm pack`.
3. Install the resulting tarball in a separate React app and verify the viewer in both Vite development and production builds.
4. Commit the version and source changes, create and push the matching Git tag, then publish and verify:

```sh
npm publish <tarball> --access public --tag latest
npm view @kyrven/react-pdf-viewer@latest version
```

</details>

---

## License

Distributed under the [MIT License](LICENSE). Third-party licenses and attributions live in [`THIRD-PARTY/`](THIRD-PARTY/).
