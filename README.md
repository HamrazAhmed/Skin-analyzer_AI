# AI Skin Analyzer & Visual Journal

> **A private, local-first cosmetic skincare companion, routine coach, and visual progress journal.**  
> Track visible skin characteristics over time, validate photo lighting and framing, build consistent AM/PM routines, and compare before/after progress—completely offline with zero cloud tracking.

[![Platform](https://img.shields.io/badge/Platform-Web_PWA_&_Android-3DDC84?logo=android&logoColor=white)](https://developer.android.com)
[![TypeScript](https://img.shields.io/badge/Language-TypeScript_5.7-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![React](https://img.shields.io/badge/Framework-React_18-61DAFB?logo=react&logoColor=black)](https://react.dev)
[![Tailwind](https://img.shields.io/badge/Styling-Tailwind_CSS_3.4-38B2AC?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Vite](https://img.shields.io/badge/Bundler-Vite_6.1-646CFF?logo=vite&logoColor=white)](https://vitejs.dev)
[![License](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

---

## Why AI Skin Analyzer?

Skin cell turnover takes between 28 and 40 days. Looking in the mirror every day makes it almost impossible to notice gradual improvements, causing many people to abandon effective skincare routines prematurely.

**AI Skin Analyzer** solves this through standardized, objective visual tracking:
* **Standardized Framing:** Validates ambient lighting, distance, and angle so photos taken months apart are truly comparable.
* **Non-Diagnostic Observations:** Evaluates visible cosmetic indicators (T-zone shine, redness, texture, pore appearance, hydration) without medical fear-mongering.
* **100% Facial Privacy:** Your facial photos never leave your device. All imagery is saved locally in on-device storage.
* **Interactive Visual Comparison:** Compare progress photos side-by-side with a draggable split-screen slider.

---

## Features at a Glance

### Standardized Photo Quality Engine
* **Pre-Capture Quality Checks:** Evaluates 4 key dimensions before analyzing:
  * **Blur Score:** High-frequency edge contrast check to prevent blurry submissions.
  * **Lighting Score:** Measures ambient exposure to prevent shadow false positives.
  * **Distance Score:** Ensures consistent face-to-camera framing.
  * **Angle Alignment:** Dedicated tracking modes for **Front Profile**, **Left Cheek**, and **Right Cheek**.

### Non-Diagnostic Cosmetic Skin Assessment
* Evaluates visible surface characteristics:
  * **T-Zone Shine & Oiliness:** Identifies specular sheen and sebum balance.
  * **Visible Redness:** Flags surface flushing, irritation, or windburn.
  * **Surface Texture:** Measures light diffusion uniformity and micro-texture.
  * **Pore Appearance:** Checks for visible follicular congestion.
  * **Hydration Balance:** Monitors epidermal plumping vs. dry flaking.
* **Goal Alignment:** Tailors recommendations to your priorities (**Texture**, **Oiliness**, **Sun Protection**, **Blemishes**, **Dryness**, **Even Tone**).

### Interactive Before & After Slider
* Inspect changes over 4, 8, or 12 weeks.
* Select two photos taken from the same angle and drag the split-screen slider left and right to inspect texture and redness side-by-side.

### AM/PM Skincare Routine Coach
* Structured layering checklist following dermatological best practices:
  1. Gentle Cleanser
  2. Hydrating Toner / Essence
  3. Treatment Serum (Niacinamide, Vitamin C, Actives)
  4. Barrier Moisturizer (Ceramides)
  5. Broad-Spectrum SPF 30+ (Morning)
* Track streaks and set habit reminders.

### Skincare Ingredients Encyclopedia
* Built-in reference covering popular active ingredients:
  * **Niacinamide (Vitamin B3):** Sebum regulation & barrier strength.
  * **Hyaluronic Acid & Glycerin:** Multi-weight humectant hydration.
  * **Ceramides:** Lipid matrix restoration.
  * **Salicylic Acid (BHA):** Pore-clearing exfoliation.
  * **Vitamin C (L-Ascorbic Acid):** Antioxidant environmental defense.
* **Compatibility Guide:** Clear dos and don'ts for pairing active ingredients (e.g. why not to mix strong AHAs with Retinoids in the same step).

### Privacy & Data Sovereignty
* **Local Storage:** All facial photos and analysis entries are saved inside your device's local storage.
* **App PIN Guard:** Optional PIN lock to protect your personal skincare photos from prying eyes.
* **Google Drive Backup:** Sync your database to your personal Google Drive account (`drive.appdata`).

---

## Directly Runnable Out of the Box?

> **YES! The app is 100% directly runnable out of the box.**

* **Run as a Web App:** Start the Vite dev server with `npm run dev` and open in any browser.
* **Run as an Android App:** Open the `app/` project in Android Studio and press **Run**.
* **Zero external API keys required:** The built-in heuristic analysis engine operates completely locally on your machine.

---

## What Do You Need to Supply? (BYOK)

| Component | Status | Notes |
|---|---|---|
| **Web / PWA Application** | **Included (Zero Setup)** | React 18, Tailwind CSS, Lucide icons. |
| **Photo Quality Validator** | **Included (Zero Setup)** | Runs on-device in the browser/client. |
| **Routine Coach & Ingredient Guide** | **Included (Zero Setup)** | Complete built-in reference library. |
| **Local Photo Storage** | **Included (Zero Setup)** | Uses local browser/device storage. |
| **Google Drive Cloud Backup** | **Optional** | Connect personal Google account for cloud backups. |

---

## Quickstart Guide

### Option A: Run as a Modern Web / PWA App

#### Prerequisites
* [Node.js](https://nodejs.org/) (v18 or newer recommended).

#### Step 1: Install Dependencies
```bash
npm install
```

#### Step 2: Start Development Server
```bash
npm run dev
```
Open your browser to `http://localhost:3000` to launch the application.

#### Step 3: Build for Production
```bash
npm run build
```
The optimized production bundle will be generated in `dist/`.

---

### Option B: Run as a Native Android App

#### Prerequisites
* [Android Studio](https://developer.android.com/studio) (Koala, Ladybug, or newer).
* Android SDK (API 24 or newer).

#### Step 1: Open in Android Studio
1. Launch Android Studio.
2. Select **Open** and choose the `app/` directory (or project root).
3. Wait for Gradle sync to complete.

#### Step 2: Run on Device / Emulator
1. Connect a physical Android phone or start an emulator.
2. Click the green **Run** button (`Shift + F10`).

---

## Architecture & Codebase

```
src/
├── App.tsx                       # Main application state & view router
├── main.tsx                      # Vite React entrypoint
├── types/                        # TypeScript domain interfaces (SkinAnalysis, PhotoQuality)
├── components/
│   ├── AnalyzeView.tsx           # Camera capture, quality scoring, and analysis trigger
│   ├── ProgressView.tsx          # Visual timeline & before/after comparison slider
│   ├── RoutineCoachView.tsx      # AM/PM skincare routine checklists & streak counter
│   ├── KnowledgeCoachView.tsx    # Ingredient compatibility encyclopedia
│   ├── SimulationsView.tsx       # 4/8/12-week barrier improvement simulator
│   ├── HomeView.tsx              # Daily readiness summary & quick actions
│   └── SettingsView.tsx          # App lock, goals, backup & reset
└── utils/
    ├── aiAnalysis.ts             # Cosmetic observation algorithms
    ├── storage.ts                # Local-first persistence engine
    ├── googleDrive.ts            # OAuth2 Google Drive v3 sync (drive.file)
    └── audio.ts                  # Sound feedback helper
```

 For full system design, hybrid architecture, and security flows, see **[SYSTEM_DESIGN.md](SYSTEM_DESIGN.md)**, **[ARCHITECTURE.md](ARCHITECTURE.md)**, and **[USER_MANUAL.md](USER_MANUAL.md)**.

---

## Non-Diagnostic Wellness Notice

This application is designed solely for personal cosmetic observation, skincare routine tracking, and educational purposes. **It is not a medical device and does not provide dermatological diagnosis or medical treatment.** If you notice bleeding, irregular, or rapidly changing skin lesions, please consult a licensed dermatologist.

---

## Contributing

Contributions, bug reports, and suggestions are welcome!
1. Fork the Project.
2. Create your Feature Branch (`git checkout -b feature/NewFeature`).
3. Commit your Changes (`git commit -m 'Add NewFeature'`).
4. Push to the Branch (`git push origin feature/NewFeature`).
5. Open a Pull Request.

---

## License

Distributed under the **MIT License**. See `LICENSE` for more information.
