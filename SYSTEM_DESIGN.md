# System Design — AI Skin Analyzer

**AI Skin Analyzer** is a cross-platform cosmetic skincare companion and longitudinal photo journal built with a **React 18 + TypeScript + Vite + Tailwind CSS** client engine paired with an **Android container (`app/MainActivity.kt`)**. It validates capture quality, organizes multi-angle visual timelines, coaches AM/PM routines, and syncs user-owned backups directly to Google Drive via Google Identity Services (GIS).

---

## 1. System Goals & Design Principles

1. **Strict Non-Diagnostic Cosmetic Scope:** Designed purely for visual skincare logging, routine consistency, and ingredient education—never medical diagnosis or clinical dermatology.
2. **Local-First Facial Privacy:** Selfies, SVG comparison baselines, analysis histories, and routine states stay inside browser/WebView local storage (`src/utils/storage.ts`) with zero third-party telemetry.
3. **Condition-Normalized Capture:** Because lighting and motion blur invalidate visual skin comparisons, `AnalyzeView` evaluates blur, luminance, framing distance, and head angle before running analysis.
4. **Zero Hardcoded Credentials:** OAuth Client IDs are injected strictly via `import.meta.env.VITE_GOOGLE_CLIENT_ID` without bundled developer PII or secrets.

---

## 2. High-Level Hybrid Architecture

```mermaid
flowchart TD
    subgraph AndroidShell["Android Host Container"]
        MA["MainActivity.kt (Compose + Theme Shell)"]
    end

    subgraph WebApp["React 18 + TypeScript SPA (src/)"]
        APP["App.tsx (State Orchestrator + PIN Lock)"]
        HOME["HomeView & StatsView & HabitsView & TasksView"]
        ANALYZE["AnalyzeView (Camera + Quality Gate)"]
        PROGRESS["ProgressView (Multi-Angle Comparison Slider)"]
        COACH["RoutineCoachView & AiCoachView & SimulationsView & KnowledgeCoachView"]
        SETTINGS["SettingsView (PIN Lock + Google Drive Sync UI)"]
    end

    subgraph Logic["Domain & Persistence Modules (src/utils/)"]
        AI["aiAnalysis.ts (Cosmetic Attribute Evaluation)"]
        STORE["storage.ts (localStorage + Curated Baseline SVG Portraits)"]
        GDRIVE["googleDrive.ts (GIS OAuth2 + Drive REST v3 API)"]
    end

    MA --> APP
    APP --> HOME & ANALYZE & PROGRESS & COACH & SETTINGS
    ANALYZE --> AI --> STORE
    PROGRESS --> STORE
    SETTINGS --> GDRIVE --> DriveAPI["Google Drive REST v3 (drive.file)"]
```

---

## 3. Core Subsystems & Data Flows

### 3.1 Capture Quality Gate & Cosmetic Evaluation (`AnalyzeView` + `aiAnalysis.ts`)
1. Captures `front`, `left`, or `right` angle framing.
2. Computes `PhotoQuality` metrics (`blurScore`, `lightingScore`, `distanceScore`, `angleScore` on a `0–100` scale).
3. Evaluates cosmetic surface signals across five non-medical categories: **T-Zone Shine**, **Visible Redness**, **Surface Texture**, **Pore Appearance**, and **Hydration Balance**, emitting confidence scores, evidence descriptions, and routine recommendations.

### 3.2 Visual Comparison & Barrier Simulator
- **`ProgressView`:** Pairs same-angle photos across dates (e.g., Day 1 vs. Day 18) with an interactive split-screen slider so surface shifts are compared under matching coordinates.
- **`SimulationsView`:** Projects 4-, 8-, and 12-week barrier consistency curves using exponential saturation (`Baseline + (Max - Baseline) * (1 - exp(-k * t))`).

### 3.3 Google Drive Sync Flow (`src/utils/googleDrive.ts`)

```mermaid
sequenceDiagram
    autonumber
    actor User
    participant UI as SettingsView
    participant GIS as google.accounts.oauth2 (GIS)
    participant GD as googleDrive.ts
    participant API as Google Drive v3 / UserInfo

    User->>UI: Clicks "Sign in / Backup to Google Drive"
    UI->>GD: requestGoogleDriveToken() [VITE_GOOGLE_CLIENT_ID]
    GD->>GIS: initTokenClient(scope: drive.file userinfo.profile userinfo.email)
    GIS-->>GD: access_token
    GD->>API: GET /oauth2/v3/userinfo
    API-->>UI: Dynamic profile (name, email, picture) — never hardcoded
    UI->>GD: Upload serialized JSON backup to Google Drive v3
    GD-->>UI: Updated lastBackupTime
```

---

## 4. Security, Privacy & Configuration

- **PII & Secret Hygiene:** No hardcoded developer names, emails, or client secrets exist in `src/`. `VITE_GOOGLE_CLIENT_ID` is optional and configured via `.env`.
- **Manifest Permissions:** `app/src/main/AndroidManifest.xml` explicitly includes `INTERNET` permission for optional Drive sync while keeping `localStorage` primary for offline operation.
- **PIN Guard:** Optional App Lock PIN protects local journal entries from casual device inspection.

---

## 5. Architectural Trade-Offs

- **Client-Side Persistence (`localStorage`):** Ideal for instant zero-backend portability in WebViews and browsers, though browser storage quotas (`~5–10 MB`) bound how many high-resolution full-size photos can be stored inline before compression or Drive offloading is needed.
- **Optional OAuth Integration:** When `VITE_GOOGLE_CLIENT_ID` is absent, the app continues operating cleanly in local-only mode without failing startup.
