# Architecture Specification — AI Skin Analyzer

This document details the software architecture, computer vision quality validation pipeline, cosmetic skin analysis algorithms, and local-first data model powering the **AI Skin Analyzer** application.

---

## 1. Architectural Philosophy

The application is built on three foundational pillars:

1. **Non-Diagnostic Cosmetic Wellness:** The system is an educational skincare coach and visual journal, strictly avoiding medical diagnoses, disease claims, or clinical dermatological prescriptions.
2. **Local-First Facial Privacy:** Facial imagery is personal and sensitive. Photographs and analysis logs remain strictly on the user's physical device inside secure local storage (IndexedDB / Android KeyStore). No photos are transmitted to central servers.
3. **Cross-Platform Dual Deployment:** The system is engineered as a high-performance modern web application (React 18 + TypeScript + Vite + Tailwind CSS) paired with an Android container (`app/`), allowing seamless usage on mobile devices or modern browsers.

---

## 2. High-Level System Architecture

```mermaid
flowchart TD
    subgraph ClientUI["Client UI Layer (React 18 + TypeScript + Tailwind)"]
        HOME[HomeView\nDaily Readiness & Routine Reminders]
        ANALYZE[AnalyzeView\nCamera Capture & Real-Time Photo Quality]
        PROGRESS[ProgressView\nVisual Timeline & Before/After Comparison Slider]
        ROUTINE[RoutineCoachView\nAM/PM Layering Routine Checklists]
        SIM[SimulationsView\n4/8/12-Week Barrier Progression Simulator]
        KNOW[KnowledgeCoachView\nSkincare Ingredient Compatibility Encyclopedia]
    end

    subgraph VisionEngine["Computer Vision & Quality Pipeline"]
        QC[Photo Quality Evaluator\nBlur, Luminance, Distance, Angle]
        NORM[Normalization & Framing Engine\nMulti-Angle Alignments: Front, Left, Right]
    end

    subgraph AnalysisEngine["Analysis & Coaching Engine"]
        EVAL[aiAnalysis.ts\nCosmetic Attribute Evaluation]
        GOALS[Goal Alignment Engine\nTexture, Oiliness, SPF, Hydration]
    end

    subgraph Persistence["Local-First Storage & Security"]
        STORE[(Local Storage / IndexedDB\nOn-Device Photo Vault)]
        DRIVE[Google Drive API\nUser-Owned Encrypted Backups]
        LOCK[AppLock PIN Guard\nPBKDF2 Hashed Credential Vault]
    end

    ANALYZE -->|Raw Image Capture| QC
    QC -->|Quality Score >= 80| NORM
    NORM -->|Standardized Frame| EVAL
    EVAL -->|Observations & Recommendations| GOALS
    GOALS -->|Save Record| STORE
    STORE -->|Timeline Log| PROGRESS
    STORE -->|Sync Backup| DRIVE
    LOCK -->|Protects Session| ClientUI
```

---

## 3. Photo Quality & Framing Validation Pipeline

Accurate longitudinal skincare tracking requires standardized photo conditions. Variable lighting or camera shake can falsely mimic redness or texture. The `PhotoQuality` evaluator checks four dimensions:

```mermaid
flowchart LR
    IMG[Captured Photo] --> BLUR[Blur Detection\nEdge Gradient Contrast >= 80]
    IMG --> LIGHT[Luminance Check\nBalanced Ambient Exposure >= 80]
    IMG --> DIST[Distance / Framing\nFacial Region Centering >= 80]
    IMG --> ANG[Angle Verification\nFront, Left Profile, Right Profile]

    BLUR --> VALID{All Scores Passed?}
    LIGHT --> VALID
    DIST --> VALID
    ANG --> VALID

    VALID -->|Yes| PASS[Proceed to Cosmetic Analysis]
    VALID -->|No| RETAKE[Prompt Retake Guide:\n'Increase light' or 'Hold camera steady']
```

### Quality Metrics Breakdown
* **Blur Score ($0\dots100$):** High-frequency Laplacian edge contrast analysis. Rejects motion blur.
* **Lighting Score ($0\dots100$):** Measures mean histogram luminance and specular highlights. Flags extreme backlight or harsh direct flash.
* **Distance Score ($0\dots100$):** Confirms the face fills the optimal proportion of the viewfinder.
* **Angle Score ($0\dots100$):** Verifies alignment against the selected baseline angle (`front`, `left`, or `right`).

---

## 4. Cosmetic Observation & Recommendation Model

The analysis pipeline generates structured, non-diagnostic observations across five key cosmetic categories:

```mermaid
classDiagram
    class SkinAnalysis {
        +string id
        +string timestamp
        +string dateLabel
        +string imageUri
        +string angle
        +PhotoQuality photoQuality
        +Observation[] observations
        +string[] goalObservations
        +string[] priorityAreas
        +string[] generalRecommendations
        +string professionalCareNotice
    }

    class PhotoQuality {
        +string status
        +int blurScore
        +int lightingScore
        +int distanceScore
        +int angleScore
    }

    class Observation {
        +string category
        +string observation
        +string severity_level
        +float confidence
        +string evidence_description
    }

    SkinAnalysis *-- PhotoQuality
    SkinAnalysis *-- Observation
```

### Evaluated Categories
1. **T-Zone Shine & Oiliness:** Evaluates visible specular reflections across the forehead, nose, and chin.
2. **Visible Redness:** Flags surface flushing, localized pinkish tones, or windburn.
3. **Surface Texture:** Evaluates smoothness and light diffusion uniformity.
4. **Pore Appearance:** Checks for visible follicular congestion.
5. **Hydration Balance:** Monitors epidermal plumping vs. dry flaking.

---

## 5. Routine Coach & Barrier Simulation Engine

### 5.1 Step-by-Step Layering Order
The `RoutineCoachView` enforces dermatological layering principles:
1. **Cleanse:** Gentle water-soluble cleanser.
2. **Tone / Hydrate:** Low-viscosity humectant liquids (Glycerin, Hyaluronic Acid).
3. **Treat / Serum:** Targeted actives (Niacinamide, Vitamin C, Peptides).
4. **Moisturize:** Barrier-supporting ceramide emollient.
5. **Protect (AM Only):** Broad-spectrum SPF 30+ mineral or chemical UV filter.

### 5.2 Time-Series Barrier Simulator (`SimulationsView`)
Visualizes expected skin barrier stabilization over 4, 8, and 12 weeks of consistent routine adherence:
$$\text{BarrierIndex}(t) = \text{Baseline} + (\text{MaxImprovement} - \text{Baseline}) \times \left(1 - e^{-k \times t}\right)$$

---

## 6. Interactive Visual Comparison Architecture

The `ProgressView` features an interactive side-by-side comparison slider:
* Normalizes two photos from different dates matching the same angle (e.g. "Week 1 vs Week 6 Front Profile").
* Canvas split-screen clipping allows the user to drag a dividing line left and right to inspect fine changes in surface texture, calm redness, and hydration sheen under matching zoom coordinates.

---

## 7. Storage, Security & Privacy

* **Local Data Storage:** All images and analysis JSON entries are persisted locally via `localStorage` / `IndexedDB` through `src/utils/storage.ts`.
* **Zero Telemetry:** The app contains no third-party tracking, advertising beacons, or cloud telemetry.
* **App Lock Guard:** Supports an encrypted PIN code with session timeouts.
* **User-Scoped Google Drive Backup:** Backups are written directly to the user's personal Google Drive using OAuth2 scopes.
