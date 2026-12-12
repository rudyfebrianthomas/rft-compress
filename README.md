# RFT Compress

[![React](https://img.shields.io/badge/React-19.3-61DAFB?style=for-the-badge&logo=react&logoColor=18181B)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-8.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![WebAssembly](https://img.shields.io/badge/WebAssembly-654FF0?style=for-the-badge&logo=webassembly&logoColor=white)](https://webassembly.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-18181B?style=for-the-badge)](./LICENSE)

Client-side media compression app for converting images to WebP, optimizing animated GIFs, and encoding audio files to MP3 directly in the browser. All decoding, encoding, previewing, and ZIP bundling run locally in memory with zero server uploads.

Live app: [https://rft-compress.vercel.app/](https://rft-compress.vercel.app/)

![RFT Compress preview](public/preview.webp)

## ✨ Features

### 🏠 Home (`/`)

- **Tool launcher**: Cards for **Compress Image** (`/image`) and **Compress Audio** (`/sound`) with supported format summaries and direct navigation to `/about`.

### 🖼️ Image Compression (`/image`)

- **Supported inputs**: Accepts `PNG`, `JPG`/`JPEG`, `WebP`, `BMP`, `AVIF`, and `GIF` via file extension or MIME type.
- **Format-aware encoding**: Converts static images (`PNG`, `JPG`, `WebP`, `BMP`, `AVIF`) to `.webp` via WebAssembly `libwebp` (`@jsquash/webp`), and optimizes `.gif` files in place with lossy LZW compression via `gifsicle-wasm-browser` (`-O2` up to 5 MB, `-O1` above 5 MB).
- **Quality control & recompression**: Range slider from `30%` to `95%` in `5%` increments (default `80%`). Changing the slider after files finish reveals a **Re-apply** button to re-encode the current queue at the new quality.
- **Upload validation**: Drag-and-drop zone and keyboard-accessible picker (`Enter` or `Space`) support multi-file selection, skip duplicate files (matched by name, size, lastModified, and MIME type) with a status notice, and display an unsupported-format alert that clears after 5 seconds.
- **Previews & downloads**: Displays checkerboard thumbnails, output dimensions (`width×height`), original vs. compressed size, percentage saved (or a notice when output is equal/larger), `Download` / `Downloaded` status per item, single-item removal, queue clear, and batch export to `compressed-images.zip`.

### 🎵 Audio Compression (`/sound`)

- **Supported inputs**: Accepts `WAV`, `MP3`, `OGG`, `FLAC`, `M4A`, `AAC`, `WebM`, `OPUS`, `AIFF`, `WMA`, and `audio/*` MIME types.
- **MP3 encoding & normalization**: Decodes audio through the browser `AudioContext`, resamples non-LAME sample rates to `44100 Hz` with `OfflineAudioContext`, clamps channels to mono or stereo, and encodes PCM chunks (`1152` samples) to `.mp3` using `@breezystack/lamejs`.
- **Bitrate presets & recompression**: Toggle pills for `64k`, `96k`, `128k` (default), and `192k` with `Re-apply` support when the selected bitrate differs from encoded items.
- **Inline playback & batch export**: Built-in play/pause button per track alongside duration (`m:ss`), sample rate (`kHz`), channel label (`Mono` / `Stereo`), individual downloads, and batch export to `compressed-sound.zip`.

### ℹ️ About & UI Behavior (`/about`)

- **Usage guide & format matrix**: Documents the 3-step workflow and input/output/encoder table on `/about`.
- **Theme & accessibility**: Light/dark theme toggle persisted in `localStorage` (`theme`) with system preference detection, an inline pre-paint script in `index.html` to avoid flash, a skip-to-content link, `MotionConfig reducedMotion="user"`, and a modal progress overlay (`LoadingOverlay`) that locks background interaction (`inert`) while processing.

## 🧱 Architecture

RFT Compress runs entirely as a single-page application in the browser with no backend API or file storage. Files stay in memory as `File` and `Blob` objects, and object URLs are revoked when items are replaced, removed, cleared, or when queues unmount.

```mermaid
flowchart LR
  A["DropZone / File Picker"] --> B["partitionNewFiles()"]
  B -->|Unsupported| C["Auto-dismissing Error Banner (5s)"]
  B -->|Duplicate| D["Duplicate Status Notice"]
  B -->|Accepted| E["useMediaQueue + useBatchRunner"]
  E -->|Static Image| F["Canvas Decode -> @jsquash/webp -> .webp"]
  E -->|GIF| G["gifsicle-wasm-browser (-O1/-O2) -> .gif"]
  E -->|Audio| H["AudioContext + OfflineAudioContext -> lamejs -> .mp3"]
  F --> I["ResultRow + ObjectURL Preview"]
  G --> I
  H --> I
  I -->|Single| J["Direct Blob Download"]
  I -->|Batch| K["fflate (level 0) -> .zip Download"]
```

> [!NOTE]
> All compression runs locally on the client thread with short event-loop yields (`16 ms` between batch items in `useBatchRunner` and periodic yields every `40` MP3 frames in `encodePcmToMp3`) so the progress dialog remains responsive without a server worker.

> [!IMPORTANT]
> Browser decoding relies on `createImageBitmap` (with `HTMLImageElement` + `Canvas` fallback) for images and `AudioContext.decodeAudioData` for audio, so decode support for formats like AVIF or M4A depends on the host browser. Vite also excludes `@jsquash/webp` from `optimizeDeps` in `vite.config.ts` so its WebAssembly asset loads cleanly.

## 🛠️ Tech Stack

| Category | Technology | Role |
| :--- | :--- | :--- |
| Framework | React `19.3.1` | Component UI and state management |
| Language | TypeScript `7.0.2` | Strict static typing across app and tests |
| Routing | Wouter `3.13.0` | Lightweight client-side routing (`/`, `/image`, `/sound`, `/about`) |
| Styling | Tailwind CSS `4.3.5` (`@tailwindcss/vite`) | Utility styling and CSS custom property theming |
| Typography | `@fontsource-variable/commissioner` `5.3.0`, DM Mono | Display, body, and tabular numeric typography |
| Animation | Motion `14.14.0` | Page transitions, nav indicator pill, reduced-motion support |
| Image Codecs | `@jsquash/webp` `1.5.0`, `gifsicle-wasm-browser` `1.5.19` | WebAssembly WebP encoding and lossy GIF optimization |
| Audio Codec | `@breezystack/lamejs` `1.2.7` | Client-side MP3 encoding from Web Audio PCM buffers |
| Archiving | `fflate` `0.8.3` | Uncompressed (`level: 0`) client-side `.zip` bundling |
| Build & Lint | Vite `8.3.6`, Oxlint `1.90.0` | Dev server, production bundle, React/OXC linting |
| Testing | Vitest `5.1.0`, `@vitest/coverage-v8`, Testing Library, jsdom `31.0.1` | Unit, hook, component, and coverage testing |

## 🚀 Getting Started

### Prerequisites

- Node.js (LTS recommended) and npm

### Local Setup

```bash
git clone https://github.com/rudyfebrianthomas/rft-compress.git
cd rft-compress
npm install
npm run dev
```

No `.env` file or environment variables are required.

## 📜 Scripts

```bash
npm run dev            # Start the Vite development server
npm run build          # Build the production bundle with Vite
npm run preview        # Preview the production build locally
npm run typecheck      # Run TypeScript type checking (tsc -b)
npm run lint           # Run Oxlint across the repository
npm run test           # Run the Vitest suite once
npm run test:watch     # Run Vitest in watch mode
npm run test:coverage  # Run Vitest with V8 coverage reporting
```

## 🧪 Testing

Vitest runs in a `jsdom` environment configured in `vitest.config.ts`, `tsconfig.test.json`, and `tests/setup.ts` (scoped to `tests/**/*.test.{ts,tsx}`):

- `tests/App.test.tsx`: App shell routing, unknown-route redirects, and header theme toggle
- `tests/components/`: `DropZone` (keyboard/drop/disabled) and `ResultRow` download states
- `tests/pages/`: `CompressImagePage` and `CompressSoundPage` controls, `Re-apply`, and `Clear` flows
- `tests/hooks/`: `useTheme`, `useBatchRunner`, and `useMediaQueue` state and timer transitions
- `tests/utils/`: `compressImage`, `compressSound`, `download` (ZIP bundling), `format`, and `mediaItems`

## 📁 Project Structure

```text
rft-compress/
├── public/
│   ├── favicon.ico
│   └── preview.webp
├── src/
│   ├── components/
│   │   ├── CompressionResultsSection.tsx
│   │   ├── DropZone.tsx
│   │   ├── Footer.tsx
│   │   ├── Header.tsx
│   │   ├── ImageResultCard.tsx
│   │   ├── LoadingOverlay.tsx
│   │   ├── MediaCompressPage.tsx
│   │   ├── ResultRow.tsx
│   │   └── SoundResultCard.tsx
│   ├── constants/
│   │   ├── compression.ts
│   │   ├── navigation.ts
│   │   └── pages.ts
│   ├── hooks/
│   │   ├── useAudioPreview.ts
│   │   ├── useBatchRunner.ts
│   │   ├── useFileDrop.ts
│   │   ├── useMediaQueue.ts
│   │   └── useTheme.ts
│   ├── pages/
│   │   ├── AboutPage.tsx
│   │   ├── CompressImagePage.tsx
│   │   ├── CompressSoundPage.tsx
│   │   └── HomePage.tsx
│   ├── utils/
│   │   ├── compressImage.ts
│   │   ├── compressSound.ts
│   │   ├── download.ts
│   │   ├── format.ts
│   │   └── mediaItems.ts
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── types.ts
├── tests/
│   ├── components/
│   │   ├── DropZone.test.tsx
│   │   └── ResultRow.test.tsx
│   ├── hooks/
│   │   ├── useBatchRunner.test.ts
│   │   ├── useMediaQueue.test.ts
│   │   └── useTheme.test.ts
│   ├── pages/
│   │   └── MediaPages.test.tsx
│   ├── utils/
│   │   ├── compressImage.test.ts
│   │   ├── compressSound.test.ts
│   │   ├── download.test.ts
│   │   ├── format.test.ts
│   │   └── mediaItems.test.ts
│   ├── App.test.tsx
│   └── setup.ts
├── index.html
├── LICENSE
├── package.json
├── tsconfig.json
├── tsconfig.test.json
├── vite.config.ts
└── vitest.config.ts
```

## 📄 License

Licensed under the [MIT License](./LICENSE).
