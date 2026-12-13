# rft-compress

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=000000)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=for-the-badge&logo=typescript&logoColor=FFFFFF)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=FFFFFF)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=FFFFFF)
![Vitest](https://img.shields.io/badge/Vitest-5-6E9F18?style=for-the-badge&logo=vitest&logoColor=FFFFFF)
![License](https://img.shields.io/badge/License-MIT-18181B?style=for-the-badge)

A privacy-first browser media compressor for converting images to WebP or optimized GIF and encoding audio files to MP3. All decoding, optimization, and ZIP packaging run locally in memory with zero server uploads.

Live app: [rft-compress.vercel.app](https://rft-compress.vercel.app/)

![RFT Compress preview](public/preview.webp)

## ✨ Features

- **Home (`/`)**: Tool directory linking directly to image compression (`/image`), audio compression (`/sound`), and format documentation (`/about`), with sticky header navigation, active route indicator, skip-to-content link, and persisted light/dark theme toggle.
- **Image Compression (`/image`)**:
  - Accepts `PNG`, `JPG`, `JPEG`, `WebP`, `BMP`, `AVIF`, and `GIF` via drag-and-drop or keyboard-accessible file picker.
  - Encodes static images to `WebP` (`@jsquash/webp`) with transparency preserved, and optimizes animated `GIF` files (`gifsicle-wasm-browser`) using `-O2` (or `-O1` above 5 MB).
  - Adjustable quality slider (`30%` to `95%`, step `5%`, default `80%`) with an on-demand `Re-apply` action whenever the slider differs from completed items.
  - Checkerboard thumbnail previews, pixel dimensions, savings percentage, per-file download state tracking, and batch ZIP export (`compressed-images.zip`).
- **Audio Compression (`/sound`)**:
  - Accepts `WAV`, `MP3`, `OGG`, `FLAC`, `M4A`, `AAC`, `WebM`, `Opus`, `AIFF`, and `WMA` audio files.
  - Decodes via Web Audio API, automatically resamples unsupported sample rates to `44.1 kHz` with `OfflineAudioContext`, and encodes mono or stereo `MP3` via `@breezystack/lamejs`.
  - Bitrate selector (`64k`, `96k`, `128k`, `192k`, default `128k`) with `Re-apply` support for batch re-encoding.
  - Built-in inline audio preview player (`Play` / `Pause`), duration/sample-rate/channel metadata, individual MP3 downloads, and batch ZIP export (`compressed-sound.zip`).
- **Queue Validation & Progress**:
  - Deduplicates already-uploaded files by name, size, modified timestamp, and MIME type, surfacing a duplicate skip count notice.
  - Rejects unsupported files with an auto-dismissing error alert (`5000 ms`) listing up to 3 filenames plus allowed formats.
  - Full-screen accessible modal progress overlay (`role="dialog"`, `aria-modal="true"`, `inert` background, scroll lock) reporting completed counts and the active filename.
- **About (`/about`)**: Step-by-step usage guide and supported input/output format reference table.

## 🧱 Architecture

All media processing happens strictly on the client. Files selected in `DropZone` are validated and queued by `useMediaQueue`, processed sequentially through `useBatchRunner` so the loading overlay repaints between tasks, and stored as in-memory `Blob` and object URLs that are revoked when items are replaced, removed, cleared, or unmounted.

```mermaid
flowchart LR
  Input["User Drop / File Picker"] --> Filter["partitionNewFiles() Validation & Deduplication"]
  Filter -->|Invalid| Error["Auto-Dismiss Error (5s)"]
  Filter -->|Valid Queue| Batch["useBatchRunner() Sequential Queue + LoadingOverlay"]
  Batch -->|Static Image| WebP["imageDecode -> @jsquash/webp (.webp)"]
  Batch -->|Animated GIF| GIF["gifsicle-wasm-browser (.gif)"]
  Batch -->|Audio| MP3["Web Audio API -> @breezystack/lamejs (.mp3)"]
  WebP --> Results["ResultRow Previews & Stats"]
  GIF --> Results
  MP3 --> Results
  Results --> Single["Single File Blob Download"]
  Results --> Zip["fflate Level-0 ZIP Export"]

  style Input fill:#18181b,color:#ffffff,stroke:#52525b
  style Batch fill:#27272a,color:#ffffff,stroke:#52525b
  style Zip fill:#18181b,color:#ffffff,stroke:#52525b
```

> [!NOTE]
> Because every codec runs client-side in browser memory, there are no backend APIs, databases, or environment variables required.

> [!IMPORTANT]
> Object URLs created for previews and downloads are tracked per media item and automatically revoked on recompression, item removal, queue clear, and hook unmount to prevent memory leaks.

## 🛠️ Tech Stack

| Category | Technology | Role |
| --- | --- | --- |
| Framework | React `^19.3.1`, React DOM `^19.3.1` | Component UI and client state |
| Routing | Wouter `^3.13.0` | Lightweight client-side routing |
| Language | TypeScript `^7.0.2` | Strict static typing (`tsc -b`) |
| Styling | Tailwind CSS `^4.3.5`, `@tailwindcss/vite` `^4.3.5` | Utility styling and light/dark CSS theme tokens |
| Typography | `@fontsource-variable/commissioner` `^5.3.0`, DM Mono | Display/body variable font and monospace metrics |
| Motion | Motion `^14.14.0` | Page transitions, nav pill spring, and overlay fades |
| Image Codecs | `@jsquash/webp` `^1.5.0`, `gifsicle-wasm-browser` `^1.5.19` | WebAssembly WebP encoding and lossy GIF optimization |
| Audio Codec | `@breezystack/lamejs` `^1.2.7` | Client-side PCM-to-MP3 encoding |
| Archive | `fflate` `^0.8.3` | Collision-safe ZIP archive bundling |
| Build & Lint | Vite `^8.3.6`, `@vitejs/plugin-react` `^6.1.2`, Oxlint `^1.90.0` | Bundling, HMR, and fast linting |
| Testing | Vitest `^5.1.0`, Testing Library, `jsdom` `^31.0.1` | Unit and component test suite with V8 coverage |

## 🚀 Getting Started

1. **Install dependencies** (requires Node.js and npm):

```bash
npm install
```

2. **Start the local development server**:

```bash
npm run dev
```

3. **Create a production build**:

```bash
npm run build
```

## 📜 Scripts

```bash
npm run dev            # Start Vite dev server
npm run build          # Build production bundle to dist/
npm run preview        # Preview the production build locally
npm run typecheck      # Run TypeScript compiler checks (tsc -b)
npm run lint           # Run Oxlint across the repository
npm run test           # Run Vitest suite once
npm run test:run       # Run Vitest suite once (explicit run alias)
npm run test:watch     # Run Vitest in watch mode
npm run test:coverage  # Run Vitest with V8 coverage report
```

## 🧪 Testing

The test suite lives under `tests/` and runs in `jsdom` via `vitest.config.ts` with `@testing-library/react`, `@testing-library/jest-dom`, and `@vitest/coverage-v8`:

- **Pages & Routing**: `tests/App.test.tsx`, `tests/pages/MediaPages.test.tsx`
- **Components**: `tests/components/DropZone.test.tsx`, `LoadingOverlay.test.tsx`, `ResultRow.test.tsx`, `SoundResultCard.test.tsx`
- **Hooks**: `tests/hooks/useAudioPreview.test.ts`, `useBatchRunner.test.ts`, `useFileDrop.test.ts`, `useMediaQueue.test.ts`, `useTheme.test.ts`
- **Utilities**: `tests/utils/compressImage.test.ts`, `compressSound.test.ts`, `download.test.ts`, `format.test.ts`, `mediaItems.test.ts`

## 📁 Project Structure

```text
rft-compress/
├── index.html                  # Document metadata, Open Graph tags, pre-hydration theme script
├── public/
│   ├── favicon.ico
│   └── preview.webp
├── src/
│   ├── App.tsx                 # Router, global queues, and shared layout shell
│   ├── index.css               # Tailwind v4 theme tokens and base styles
│   ├── main.tsx                # React entrypoint
│   ├── vite-env.d.ts           # Vite & WASM module declarations
│   ├── components/
│   │   ├── icons/
│   │   │   └── MediaIcons.tsx
│   │   ├── CompressionResultsSection.tsx
│   │   ├── DropZone.tsx
│   │   ├── Footer.tsx
│   │   ├── Header.tsx
│   │   ├── ImageResultCard.tsx
│   │   ├── LoadingOverlay.tsx
│   │   ├── MediaCompressPage.tsx
│   │   ├── PageTransition.tsx
│   │   ├── ResultRow.tsx
│   │   ├── ResultRowActions.tsx
│   │   └── SoundResultCard.tsx
│   ├── constants/
│   │   ├── compression.ts
│   │   ├── media.ts
│   │   ├── motion.ts
│   │   ├── navigation.ts
│   │   ├── pages.ts
│   │   └── theme.ts
│   ├── hooks/
│   │   ├── useAudioPreview.ts
│   │   ├── useBatchRunner.ts
│   │   ├── useFileDrop.ts
│   │   ├── useMediaQueue.ts
│   │   ├── useTheme.ts
│   │   └── useTimedMessage.ts
│   ├── pages/
│   │   ├── AboutPage.tsx
│   │   ├── CompressImagePage.tsx
│   │   ├── CompressSoundPage.tsx
│   │   └── HomePage.tsx
│   ├── types/
│   │   ├── components.ts
│   │   ├── hooks.ts
│   │   ├── media.ts
│   │   └── navigation.ts
│   └── utils/
│       ├── compressImage.ts
│       ├── compressSound.ts
│       ├── download.ts
│       ├── format.ts
│       ├── imageDecode.ts
│       └── mediaItems.ts
└── tests/                      # Unit, hook, component, and page tests
```

## 📄 License

Licensed under the [MIT License](LICENSE).
