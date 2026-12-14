# rft-compress

[![React](https://img.shields.io/badge/React-19.3.1-087EA4?style=for-the-badge&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-8.3.6-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.5-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Vitest](https://img.shields.io/badge/Vitest-5.1.0-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge)](LICENSE)

Privacy-first client-side media compressor converting static images to WebP, optimizing GIFs with WebAssembly Gifsicle, and encoding audio files to MP3 directly inside the browser with zero server uploads.

**Live Demo:** [https://rft-compress.vercel.app](https://rft-compress.vercel.app)

![rft-compress preview](public/preview.webp)

## ✨ Features

- **Image Compression (`/image`)**: Converts `PNG`, `JPG`/`JPEG`, `WEBP`, `BMP`, and `AVIF` files to `WEBP` via `@jsquash/webp` with configurable quality (`30` to `95`, default `0.8`, step `5`), and optimizes `GIF` files with `gifsicle-wasm-browser` (`-O2` up to 5 MB, `-O1` above 5 MB, lossy mapped from quality).
- **Audio Compression (`/sound`)**: Decodes `WAV`, `MP3`, `OGG`, `FLAC`, `M4A`, `AAC`, `WebM`, `OPUS`, `AIFF`, and `WMA` via Web Audio API, normalizes unsupported sample rates to `44100` Hz using `OfflineAudioContext`, and encodes `MP3` at `64`, `96`, `128`, or `192` kbps via `@breezystack/lamejs`.
- **Batch Queue & Re-compression (`useMediaQueue`, `useBatchRunner`)**: Supports drag-and-drop or multi-file browsing, duplicate file detection, per-file error isolation, live progress overlay with `inert` background locking, and one-click re-compression when quality or bitrate settings change.
- **Audio Preview & ZIP Export**: Provides inline play/pause previews for compressed MP3 tracks and bundles all completed items into `compressed-images.zip` or `compressed-sound.zip` using `fflate` (store level `0`, auto-deduplicated filenames).
- **Home, About & Theme (`/`, `/about`)**: Features route-based tool cards, privacy details, and a persistent light/dark theme switcher.

## 🧱 Architecture

All decoding, encoding, and archiving run locally in browser memory. React queues coordinate sequential batch runs through `useBatchRunner` and `useMediaQueue`, delegating image encoding to `@jsquash/webp` or `gifsicle-wasm-browser`, audio encoding to Web Audio API plus `@breezystack/lamejs`, and multi-file bundling to `fflate`.

```mermaid
flowchart LR
  A["React Drag & Drop UI"] -->|"Queue & Settings"| B["useMediaQueue & BatchRunner"]
  B --> C["WebP / Gifsicle / LameJS Encoders"]
  B --> D[("Browser Memory & ZIP Export")]

  style A fill:#eff6ff,stroke:#3b82f6,color:#1e3a8a
  style B fill:#ecfdf5,stroke:#10b981,color:#065f46
  style C fill:#fefce8,stroke:#eab308,color:#713f12
  style D fill:#f5f3ff,stroke:#8b5cf6,color:#4c1d95
```

> [!NOTE]
> `vite.config.ts` excludes `@jsquash/webp` from Vite dependency pre-bundling (`optimizeDeps.exclude`) so its WebAssembly worker/module assets resolve properly.

> [!IMPORTANT]
> Image and audio compression require browser APIs (`AudioContext`, `OfflineAudioContext`, WebAssembly, and Canvas/Image decoding); files never leave the user's device.

## 🛠️ Tech Stack

| Category | Technology | Role |
| :--- | :--- | :--- |
| Framework | React `19.3.1`, Wouter `3.13.0` | SPA rendering and client-side routing |
| Language | TypeScript `7.0.2` | Strict type checking across UI, hooks, and media encoders |
| Build Tool | Vite `8.3.6` | Dev server and production bundling |
| Styling | Tailwind CSS `4.3.5` | Utility styling via `@tailwindcss/vite` |
| Image Encoders | @jsquash/webp `1.5.0`, gifsicle-wasm-browser `1.5.19` | WebAssembly WebP encoding and GIF optimization |
| Audio Encoder | @breezystack/lamejs `1.2.7` | In-browser PCM-to-MP3 encoding |
| Archive & Motion | fflate `0.8.3`, Motion `14.14.0` | Client-side ZIP creation and page transitions |
| Linting & Testing | Oxlint `1.90.0`, Vitest `5.1.0`, Testing Library `16.3.3` | Linting and `jsdom` unit/component tests |

## 🚀 Getting Started

### Prerequisites

- Node.js `20+`
- npm

### Local Setup

```bash
git clone https://github.com/rudyfebrianthomas/rft-compress.git
cd rft-compress
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). No `.env` file or backend configuration is required.

## 📜 Scripts

```bash
npm run dev            # Start Vite development server
npm run build          # Create production bundle in dist/
npm run typecheck      # Run TypeScript project reference build check
npm run lint           # Run Oxlint checks across source files
npm run test           # Run Vitest suite once
npm run test:run       # Run Vitest suite once
npm run test:watch     # Run Vitest in interactive watch mode
npm run test:coverage  # Run Vitest with V8 coverage report
npm run preview        # Preview the production dist/ bundle locally
```

## 🧪 Testing

Vitest (`vitest.config.ts`) runs unit, hook, component, and page tests in a `jsdom` environment using `tests/setup.ts`:

- `tests/components/`: Component tests for `DropZone`, `LoadingOverlay`, `ResultRow`, and `SoundResultCard`.
- `tests/hooks/`: Hook tests for `useAudioPreview`, `useBatchRunner`, `useFileDrop`, `useMediaQueue`, and `useTheme`.
- `tests/pages/` & `tests/App.test.tsx`: Routing and full page interaction tests for image and audio compression flows.
- `tests/utils/`: Unit tests for WebP/GIF compression, MP3 encoding, ZIP generation, formatting, and media item state helpers.

## 📁 Project Structure

```text
rft-compress/
├── public/
│   ├── favicon.ico
│   └── preview.webp
├── src/
│   ├── components/
│   │   └── icons/
│   ├── constants/
│   ├── hooks/
│   ├── pages/
│   ├── types/
│   ├── utils/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── tests/
│   ├── components/
│   ├── hooks/
│   ├── pages/
│   ├── utils/
│   ├── App.test.tsx
│   └── setup.ts
├── .oxlintrc.json
├── index.html
├── LICENSE
├── package.json
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

## 📄 License

Licensed under the [MIT License](LICENSE).
