# rft-compress

[![React](https://img.shields.io/badge/React-19.3.1-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.3.6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.5-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](LICENSE)

Privacy-first client-side image and audio compressor built with React 19, TypeScript, WebAssembly codecs, and Tailwind CSS v4. Converts static images to WebP, shrinks animated GIFs with Gifsicle, and encodes audio files to MP3 entirely in memory inside your browser with zero server uploads.

🔗 **Live Demo:** [rft-compress.vercel.app](https://rft-compress.vercel.app)

![RFT Compress Preview](public/preview.webp)

## ✨ Features

- **Image Compression (`/image`, `CompressImagePage`)**:
  - Converts `PNG`, `JPG`/`JPEG`, `WebP`, `BMP`, and `AVIF` images into WebP (`@jsquash/webp`), and optimizes `GIF` files with lossy LZW (`gifsicle-wasm-browser`, using `-O1` above `5 MB` and `-O2` otherwise).
  - Adjustable quality slider (`30%`–`95%` in `5%` steps, defaulting to `80%`) with stale-setting detection and one-click `Re-apply` batch recompression.
  - Displays checkerboard thumbnail previews, natural dimensions (`width × height`), byte savings percentages, and single-file or collision-safe ZIP download (`compressed-images.zip` via `fflate`).
- **Audio Compression (`/sound`, `CompressSoundPage`)**:
  - Decodes `WAV`, `MP3`, `OGG`, `FLAC`, `M4A`, `AAC`, and `WebM` audio through the browser Web Audio API, normalizes non-LAME sample rates to `44.1 kHz` via `OfflineAudioContext`, and encodes to MP3 (`@breezystack/lamejs`).
  - Selectable bitrate presets (`64k`, `96k`, `128k`, `192k`, defaulting to `128k`) with `Re-apply` support.
  - Shows duration, kHz sample rate, `Mono`/`Stereo` label, inline `<audio>` play/pause preview (`useAudioPreview`), and single or ZIP export (`compressed-sound.zip`).
- **Shared Queue, Accessibility & Shell (`/`, `/about`, `App`)**:
  - Drag-and-drop and keyboard-accessible file picker (`useFileDrop`), duplicate-file skipping, auto-dismissing invalid-format error alerts (`5000 ms`), and modal `LoadingOverlay` with `inert` background locking.
  - Light/dark theme persistence (`useTheme`), reduced-motion-aware `motion/react` transitions, skip-to-content link, and `/about` format guide.

## 🧱 Architecture

All decoding, encoding, and ZIP packaging execute locally in browser memory via `useMediaQueue` and `useBatchRunner`. Object URLs created for previews and compressed blobs are tracked and revoked on item removal, queue clear, or unmount (`revokeItemUrls`).

```mermaid
flowchart LR
  DROP["DropZone (useFileDrop)"] -->|"Filter & dedupe"| QUEUE["useMediaQueue + useBatchRunner"]
  QUEUE -->|"Static images"| WEBP["@jsquash/webp -> .webp"]
  QUEUE -->|"GIFs"| GIF["gifsicle-wasm-browser -> .gif"]
  QUEUE -->|"Audio"| MP3["Web Audio + @breezystack/lamejs -> .mp3"]
  WEBP & GIF & MP3 --> OUT["ResultRow / fflate ZIP Download"]

  style DROP fill:#eff6ff,stroke:#3b82f6,color:#1e3a8a
  style QUEUE fill:#fefce8,stroke:#eab308,color:#713f12
  style WEBP fill:#ecfdf5,stroke:#10b981,color:#065f46
  style GIF fill:#f5f3ff,stroke:#8b5cf6,color:#4c1d95
  style MP3 fill:#fff7ed,stroke:#f97316,color:#7c2d12
  style OUT fill:#f4f4f5,stroke:#71717a,color:#27272a
```

> [!NOTE]
> `vite.config.ts` excludes `@jsquash/webp` from dependency pre-bundling (`optimizeDeps.exclude`) so its WebAssembly binaries resolve cleanly at runtime.

> [!IMPORTANT]
> Because processing runs in browser memory, very large media batches are bounded by local tab memory and browser Web Audio codec support.

## 🛠️ Tech Stack

| Category | Technology | Role |
| --- | --- | --- |
| Framework | React (`^19.3.1`) + Wouter (`^3.13.0`) | UI components and lightweight client routing |
| Language | TypeScript (`^7.0.2`) | Strict type checking across `app`, `node`, and `test` configs |
| Build Tool | Vite (`^8.3.6`) + `@vitejs/plugin-react` | Dev server and production bundling |
| Styling | Tailwind CSS (`^4.3.5`) + `@tailwindcss/vite` | Custom theme tokens, dark mode, and utility styling |
| Motion & Fonts | `motion` (`^14.14.0`), `@fontsource-variable/commissioner` | Reduced-motion-safe transitions and bundled display/sans font |
| Codecs & Zip | `@jsquash/webp`, `gifsicle-wasm-browser`, `@breezystack/lamejs`, `fflate` | Client-side WebP, GIF, MP3 encoding and zero-compression ZIP archiving |
| Testing & Lint | Vitest (`^5.1.0`), Testing Library, `jsdom`, `oxlint` (`^1.90.0`) | Unit, hook, component, and page tests plus fast linting |

## 🚀 Getting Started

1. **Install dependencies**:

   ```bash
   npm install
   ```

2. **Start the development server**:

   ```bash
   npm run dev
   ```

## 📜 Scripts

```bash
npm run dev           # Start Vite dev server
npm run build         # Build production bundle
npm run preview       # Preview production bundle locally
npm run typecheck     # Run tsc -b across app, node, and test tsconfigs
npm run lint          # Run oxlint
npm run test          # Run Vitest suite once
npm run test:run      # Alias for single-pass Vitest run
npm run test:watch    # Run Vitest in watch mode
npm run test:coverage # Run Vitest with V8 coverage report
```

## 🧪 Testing

Vitest runs unit, hook, component, and page tests from `tests/` using `jsdom` and `@testing-library/react`:

```bash
npm run test:coverage
```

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
│   ├── setup.ts
│   ├── App.test.tsx
│   ├── components/
│   ├── hooks/
│   ├── pages/
│   └── utils/
├── index.html
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

## 📄 License

Licensed under the [MIT License](LICENSE).
