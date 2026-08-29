# 🌱 AgriSense — Smart Agriculture: Crop Disease & Farm Advisory System

[![Hackathon Ready](https://img.shields.io/badge/Hackathon-Submission%20Ready-success?style=for-the-badge&logo=github)](https://github.com)
[![React 19](https://img.shields.io/badge/Frontend-React%2019%20%7C%20Vite-61DAFB?style=for-the-badge&logo=react)](https://react.dev/)
[![Node.js Express](https://img.shields.io/badge/Backend-Node.js%20%7C%20Express-339933?style=for-the-badge&logo=node.js)](https://expressjs.com/)
[![PyTorch Vision Transformers](https://img.shields.io/badge/AI%2FML-ViT%20%26%20Swin--Tiny-EE4C2C?style=for-the-badge&logo=pytorch)](https://huggingface.co/)
[![Firebase](https://img.shields.io/badge/Cloud-Firebase%20Auth%20%26%20Firestore-FFCA28?style=for-the-badge&logo=firebase)](https://firebase.google.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

> **AgriSense** is an intelligent, farmer-first agricultural management platform engineered to empower smallholder and commercial farmers with real-time foliar disease diagnosis, deterministic agronomic advisories, soil-and-weather-aware precision irrigation guidance, regional pest outbreak alerts, and 5-language regional localization.

---

## 📌 Table of Contents
1. [Hackathon Problem Statement](#1-hackathon-problem-statement)
2. [Problem Overview](#2-problem-overview)
3. [Our Solution](#3-our-solution)
4. [Key Features](#4-key-features)
5. [System Architecture](#5-system-architecture)
6. [AI/ML Vision Architecture](#6-aiml-vision-architecture)
7. [Frontend Architecture](#7-frontend-architecture)
8. [Backend Architecture](#8-backend-architecture)
9. [Firebase Authentication & Firestore](#9-firebase-authentication--firestore)
10. [OpenWeather Live Weather Integration & Fallback](#10-openweather-live-weather-integration--fallback)
11. [Crop Disease Detection Workflow](#11-crop-disease-detection-workflow)
12. [Smart Irrigation & Farm Advisory Workflow](#12-smart-irrigation--farm-advisory-workflow)
13. [Supported Regional Languages](#13-supported-regional-languages)
14. [Complete Project Folder Structure](#14-complete-project-folder-structure)
15. [Technology Stack](#15-technology-stack)
16. [Local Setup Instructions](#16-local-setup-instructions)
17. [Environment Variable Configuration](#17-environment-variable-configuration)
18. [Frontend Commands](#18-frontend-commands)
19. [Backend & ML Service Commands](#19-backend--ml-service-commands)
20. [Automated Testing & Verification](#20-automated-testing--verification)
21. [Production Build Instructions](#21-production-build-instructions)
22. [Deployment Guide](#22-deployment-guide)
23. [API Endpoint Documentation](#23-api-endpoint-documentation)
24. [Security & Data Integrity](#24-security--data-integrity)
25. [GitHub Setup & Contribution Notes](#25-github-setup--contribution-notes)
26. [Hackathon Impact & Societal Benefits](#26-hackathon-impact--societal-benefits)
27. [Future Improvements](#27-future-improvements)
28. [Team Members & Roles](#28-team-members--roles)
29. [License](#29-license)

---

## 1. Hackathon Problem Statement

**Problem Statement:** `Smart Agriculture: Crop Disease and Farm Advisory System`

Agriculture is the backbone of global food security, yet millions of farmers suffer catastrophic yield losses annually due to uncontained foliar diseases, erratic weather phenomena, inadequate irrigation practices, and delayed access to scientific agronomic advisories. AgriSense delivers an accessible, production-ready AI and IoT-ready solution tailored specifically to address these challenges.

---

## 2. Problem Overview

Smallholder and commercial farmers face recurring hurdles that jeopardize farm productivity and income stability:

* **Delayed Phytopathology Diagnosis:** Identifying fungal, bacterial, or viral crop lesions traditionally requires agricultural extension visits, which can take days or weeks—often too late to stop spore spread.
* **Blanket Chemical Application:** Without accurate identification, farmers frequently over-apply broad-spectrum fungicides and pesticides, escalating input costs, degrading soil biomes, and causing chemical runoff into groundwater.
* **Irrigation Inefficiencies:** Watering crops without factoring in real-time rainfall forecasts and soil textures (sandy vs. clay vs. black) causes root rot during sudden rains or crop dehydration during heat waves.
* **Regional Pest & Outbreak Blindspots:** Isolated farmers lack early-warning channels to detect pest vectors (e.g., Brown Plant Hopper, Whitefly) emerging in neighboring districts.
* **Digital & Linguistic Divide:** Technical agricultural portals are often English-centric, leaving vernacular-speaking farmers in rural regions without accessible digital tools.
* **Intermittent Rural Connectivity:** Remote farmlands suffer from patchy mobile connectivity, causing traditional cloud-dependent mobile applications to fail in the field.

---

## 3. Our Solution

**AgriSense** bridges the gap between state-of-the-art AI computer vision and accessible agronomic advisory.

```
       ┌────────────────────────────────────────────────────────┐
       │                 AgriSense Full-Stack                   │
       │                                                        │
       │   [ 📷 In-Field Leaf Scan ] ──► [ 🧠 AI Vision / ViT ] │
       │                                          │             │
       │   [ 🌤️ Live OpenWeather   ] ──►          ▼             │
       │   [ 🌾 Soil & Crop Data   ] ──► [ 💡 Smart Advisory ]  │
       │                                          │             │
       │   [ 🌐 5 Languages        ] ──►          ▼             │
       │   [ 🔒 Firebase Cloud     ] ◄── [ 💧 Precision Water ] │
       └────────────────────────────────────────────────────────┘
```

1. **Instant Vision Diagnosis:** Deep Learning Vision Transformers classify crop leaf diseases in milliseconds with confidence scores, severity estimates, and plain-language lesion explanations.
2. **Context-Aware Farm Advisory:** Actionable, deterministic agronomic advisories generated dynamically by synthesizing disease status with real-time temperature, humidity, wind velocity, and soil texture.
3. **Precision Irrigation Advice:** Soil-texture and precipitation-aware water recommendations (`Recommended`, `Delay`, `Monitor`) prevent water wastage and crop waterlogging.
4. **Proactive Regional Alerts:** Geographic alerts filterable by state/region and crop type to warn farmers of emerging pest and disease vectors.
5. **Vernacular Accessibility:** Full localized interface in 5 languages (English, Telugu, Hindi, Tamil, Kannada) with seamless runtime switching.
6. **Graceful Offline & Fallback Resilience:** Dual-tier fallbacks for both ML vision and meteorological services ensure continuous operation even in low-resource or disconnected field environments.

---

## 4. Key Features

| Feature | Description | Implemented Status |
| :--- | :--- | :---: |
| **Farmer Authentication & Profiles** | Secure email/password login via Firebase Auth with automated farmer profile syncing. | ✅ Implemented |
| **Multi-Farm & Crop Records** | Register distinct farm plots with soil classification (Sandy, Loamy, Clay, Black) and crop tracking (acreage, planting date). | ✅ Implemented |
| **Camera & Gallery Leaf Scanner** | Interactive mobile-friendly viewfinder with leaf framing overlay, photo capture, and staged analysis animations. | ✅ Implemented |
| **Transfer Learning AI Ensemble** | Dual Vision Transformer routing (`ViT` & `Swin-Tiny`) covering Rice, Wheat, Corn, Potato, Tomato, and Chilli. | ✅ Implemented |
| **Resilient Heuristic Fallback** | Pixel-level RGB color-space segmentation heuristic (Sharp) guarantees zero downtime when ML service is offline. | ✅ Implemented |
| **OpenWeather Live Synchronization** | Real-time meteorological telemetry (temperature, humidity, condition, wind speed, rain probability, 3-day forecast). | ✅ Implemented |
| **Transparent Weather Mock Fallback** | Deterministic weather fallback simulation activates automatically if API key is omitted, invalid, or during timeouts. | ✅ Implemented |
| **Smart Precision Irrigation Advisor** | Computes status (`Recommended` / `Delay` / `Monitor`) based on soil moisture retention, temperature, and rain probability. | ✅ Implemented |
| **Deterministic Agronomic Advisory** | Contextual farm action points considering foliar health, heat stress, wind drift precautions, and soil drainage. | ✅ Implemented |
| **Regional Pest & Disease Alerts** | Feed of agricultural disease warnings filterable by state/region and crop type with actionable control guidance. | ✅ Implemented |
| **Immutable Diagnosis History Audit** | Chronological log of past crop scans with weather snapshots and advisory steps (newest first). | ✅ Implemented |
| **5-Language Regional Localization** | Complete translation dictionaries for English, Telugu (`తెలుగు`), Hindi (`हिन्दी`), Tamil (`தமிழ்`), and Kannada (`ಕನ್ನಡ`). | ✅ Implemented |
| **Offline Data Resilience** | Client-side cache persistence and local memory stores maintain full functionality during intermittent field connectivity. | ✅ Implemented |

---

## 5. System Architecture

```mermaid
flowchart TD
    subgraph Client["📱 Frontend (React 19 + Vite)"]
        UI["Farmer Dashboard / Single Page Application"]
        i18n["i18next (EN / TE / HI / TA / KN)"]
        FB_Client["Firebase Web SDK (Auth & Firestore)"]
        Scanner["Leaf Camera Viewfinder & Uploader"]
    end

    subgraph Server["🖥️ Backend API (Node.js & Express 5)"]
        Router["Express REST API (Port 5000)"]
        Multer["Multer Memory Buffer (10MB Max)"]
        AdvEngine["Deterministic Advisory Engine"]
        IrrEngine["Smart Irrigation Engine"]
        SharpFallback["Pixel Color-Space Heuristic (Sharp)"]
    end

    subgraph ML_Microservice["🧠 AI Vision Service (Python Flask / PyTorch)"]
        ViT["ViT Crop Leaf Model (wambugu71/crop_leaf_diseases_vit)"]
        Swin["Swin-Tiny Model (gianlab/swin-tiny-plantdisease)"]
        Router_ML["Crop-Aware Model Router & Outlier Rejection"]
    end

    subgraph External_Cloud["☁️ Cloud Services & APIs"]
        OWM["OpenWeatherMap 2.5 API (Live Weather & Forecast)"]
        FirestoreDB["Google Cloud Firestore (Document Database)"]
        FirebaseAuth["Google Firebase Authentication"]
    end

    %% Client Interactions
    UI --> Scanner
    UI --> i18n
    UI --> FB_Client
    FB_Client <--> FirebaseAuth
    FB_Client <--> FirestoreDB
    Scanner -->|Multipart Image POST| Router

    %% Backend Routing
    Router --> Multer
    Multer -->|Forward Image Buffer| Router_ML
    Router_ML --> ViT
    Router_ML --> Swin
    Router -.->|Microservice Offline Fallback| SharpFallback

    %% Weather & Advisory
    Router -->|Fetch Telemetry| OWM
    Router -.->|Fallback if no API key| Server
    Router --> AdvEngine
    Router --> IrrEngine

    %% Persistence & Response
    AdvEngine --> Router
    IrrEngine --> Router
    Router -->|JSON Diagnosis & Advisory Payload| UI
    Router -->|Persist Audit Record| FirestoreDB
```

---

## 6. AI/ML Vision Architecture

AgriSense utilizes deep learning **Vision Transformer (ViT)** and **Swin Transformer** models fine-tuned for agricultural phytopathology, coupled with an intelligent model router and resilient heuristic fallback:

### 1. Model Ensemble & Intelligent Routing
* **ViT Crop Leaf Model (`wambugu71/crop_leaf_diseases_vit`):**
  * Primary model for major field cereals and tubers:
    * **Rice:** Brown Spot (*Bipolaris oryzae*), Leaf Blast (*Magnaporthe oryzae*), Healthy
    * **Wheat:** Brown Rust (*Puccinia triticina*), Yellow/Stripe Rust (*Puccinia striiformis*), Healthy
    * **Corn / Maize:** Common Rust (*Puccinia sorghi*), Gray Leaf Spot (*Cercospora zeae-maydis*), Healthy
    * **Potato:** Early Blight (*Alternaria solani*), Late Blight (*Phytophthora infestans*), Healthy
* **Swin-Tiny Transformer (`gianlab/swin-tiny-patch4-window7-224-finetuned-plantdisease`):**
  * Fine-tuned transformer for horticultural crops:
    * **Tomato:** Early Blight, Late Blight, Bacterial Spot, Leaf Mold, Septoria Leaf Spot, Two-Spotted Spider Mites, Target Spot, Tomato Yellow Leaf Curl Virus (TYLCV), Tomato Mosaic Virus (ToMV), Healthy
    * **Chilli / Pepper:** Bacterial Spot (*Xanthomonas*), Healthy
* **Dynamic Request Routing:** The inference server inspects incoming `cropId` and `cropName` payloads. Vegetable leaf requests (Tomato, Chilli, Pepper) route to `swin_plants`, while field crops route to `vit_crops`.

### 2. Out-of-Domain & Low Confidence Outlier Rejection
To prevent hallucinated diagnoses when a farmer accidentally captures a non-leaf background (soil, hands, sky, equipment), the vision engine evaluates predictions:
* Rejects labels tagged as `Invalid`.
* Flags predictions with top confidence `< 20%` as `Uncertain / Non-Leaf Image Detected` (`isOutlier: true`), preventing misleading agricultural recommendations.

### 3. Resilient Color-Space Heuristic (Sharp Fallback)
If the Python ML microservice is initializing or unreachable:
* `server/services/diagnosisService.js` decodes the leaf image via `sharp` into raw RGB channels.
* Evaluates healthy chlorophyll green pixels (`G > R && G > B`) against necrotic yellow/brown lesion pixels (`R > 90, G > 50, B < 80`) and dark necrotic spots.
* Computes spot damage ratio and returns deterministic severity and advisory actions with `"isFallback": true`.

---

## 7. Frontend Architecture

The frontend is built with **React 19** and **Vite** using modular Vanilla CSS and component-driven architecture:

* **View Navigation System (`App.jsx`):** Browser-history synchronized routing supporting deep links and navigation across `/scan`, `/weather`, `/irrigation`, `/alerts`, `/history`, and `/settings`.
* **Component Hierarchy:**
  * `ScanLeaf.jsx`: Camera viewfinder, image preview, custom crop selector, and staged progress animations (`Reading pixels` ➔ `Analyzing structure` ➔ `Preparing advisory`).
  * `DiagnosisResult.jsx`: Comprehensive report showing disease diagnosis, confidence meter, severity badge (`Low`, `Moderate`, `High`), plain-language explanation, weather context, tailored farm advisory steps, and irrigation recommendation.
  * `WeatherView.jsx`: Geolocation-aware current temperature, humidity, wind velocity, precipitation probability, and 3-day weather forecast with live/demo status badges.
  * `IrrigationView.jsx`: Interactive crop and soil matrix providing immediate water advisories (`Recommended`, `Delay`, `Monitor`) with clear scientific rationale.
  * `AlertsView.jsx`: Regional pest and disease warning feed with multi-parameter filtering (by Region and Crop Type) and detailed mitigation dialogs.
  * `HistoryView.jsx`: Searchable, filterable audit log of past scans sorted newest first with modal report inspection.
  * `SettingsView.jsx`: Farmer profile details, language switcher, farm plot management, and custom crop registrations.
  * `common/`: Reusable primitives including `LoadingSkeleton.jsx`, `ErrorState.jsx`, `EmptyState.jsx`, and `ErrorBoundary.jsx`.
* **Design System (`App.css`, `index.css`):** Glassmorphism cards, CSS variables, high-contrast dark/agronomic green color palette, micro-animations, and responsive layout for mobile and desktop screens.
* **Internationalization (`i18n.js`):** Built on `react-i18next` with JSON translation catalogs in `locales/` (`en.json`, `te.json`, `hi.json`, `ta.json`, `kn.json`).

---

## 8. Backend Architecture

The backend is built with **Node.js** and **Express 5** adhering to a decoupled service-oriented pattern:

* **Server Initialization (`server.js`):** Express application with configurable CORS origin whitelisting (`CORS_ORIGIN`), JSON body parser, and `/api/health` monitoring endpoint.
* **Modular REST Routers (`routes/`):**
  * `farmers.js`: CRUD endpoints for farmer profiles with in-memory fallback.
  * `farms.js`: Register and retrieve farms categorized by soil type.
  * `crops.js`: Associate crops with specific farm plots.
  * `diagnose.js`: Multer-powered image upload handler integrating AI inference, weather telemetry, advisory generation, and Firestore persistence.
  * `weather.js`: Coordinate-based weather proxy with strict latitude/longitude validation.
  * `advisory.js`: Standalone agronomic advisory generator endpoint.
  * `alerts.js`: Regional pest alert distributor with Firestore and demo-seed fallback.
  * `history.js`: Query diagnosis audit logs by crop ID or retrieve all logs (newest first).
* **Decoupled Service Layer (`services/`):**
  * `diagnosisService.js`: ML microservice bridge with automatic Sharp color-space fallback.
  * `weatherService.js`: OpenWeatherMap live client with graceful mock fallback.
  * `advisoryService.js`: Deterministic agronomic rule evaluation engine.
  * `irrigationService.js`: Soil and meteorological water balance calculation engine.
  * `diagnosisStore.js`: Persistent in-memory fallback store for offline operations.

---

## 9. Firebase Authentication & Firestore

AgriSense provides end-to-end integration with Google Firebase services:

### Client-Side Firebase Integration (`client/src/firebase.js`)
* **Firebase Authentication:** Email and password registration, login, session persistence, and auth state change observation via `onAuthStateChanged`.
* **Cloud Firestore:** Modular SDK manages direct client queries for farmer profiles, registered farms, crops, and diagnosis history.
* **Graceful Unconfigured Mode:** If Firebase credentials are not yet configured in `client/.env`, the client operates smoothly in demo mode without crashing.

### Firestore Security Schema & Rules (`firestore.rules`)
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAuthenticated() { return request.auth != null; }
    function isFarmOwner(farmId) {
      return isAuthenticated() && 
        exists(/databases/$(database)/documents/farms/$(farmId)) && 
        get(/databases/$(database)/documents/farms/$(farmId)).data.farmerId == request.auth.uid;
    }
    function isCropOwner(cropId) {
      return isAuthenticated() && 
        exists(/databases/$(database)/documents/crops/$(cropId)) && 
        isFarmOwner(get(/databases/$(database)/documents/crops/$(cropId)).data.farmId);
    }

    match /farmers/{farmerId} { allow read, write: if isAuthenticated() && request.auth.uid == farmerId; }
    match /farms/{farmId} { allow read, write: if isAuthenticated() && resource.data.farmerId == request.auth.uid; }
    match /crops/{cropId} { allow read, write: if isAuthenticated() && isFarmOwner(resource.data.farmId); }
    match /diagnoses/{diagnosisId} {
      allow read, create: if isAuthenticated() && isCropOwner(request.resource.data.cropId);
      allow update, delete: if false; // Immutable audit trail
    }
    match /alerts/{alertId} {
      allow read: if isAuthenticated();
      allow write: if false; // Write-protected; server/admin only
    }
  }
}
```

### Server-Side Firebase Admin SDK (`server/config/firebaseAdmin.js`)
* Server supports initializing `firebase-admin` via `FIREBASE_SERVICE_ACCOUNT_KEY` (JSON string) or individual environment variables (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`).
* When credentials are not supplied, the backend uses in-memory Map stores (`fallbackFarmers`, `fallbackFarms`, `fallbackCrops`, `fallbackDiagnoses`), ensuring development and evaluation work out of the box.

---

## 10. OpenWeather Live Weather Integration & Fallback

Meteorological factors directly dictate crop disease virulence and watering requirements. AgriSense includes a robust weather client in `server/services/weatherService.js`:

```
              ┌────────────────────────────────────────────────┐
              │      Weather Request (lat, lon coordinates)     │
              └───────────────────────┬────────────────────────┘
                                      │
                       Is OPENWEATHER_API_KEY valid?
                                     / \
                              YES   /   \   NO / Unconfigured
                                   ▼     ▼
             ┌─────────────────────────┐ ┌─────────────────────────┐
             │ OpenWeatherMap 2.5 API  │ │ Deterministic Mock Data │
             │ (/weather & /forecast)  │ │ (source: "mock")        │
             └────────────┬────────────┘ └────────────┬────────────┘
                          │                           │
                   Did API succeed?                   │
                         / \                          │
                  YES   /   \   NO (Timeout / 401)    │
                       ▼     └──────────────┐         │
          ┌─────────────────────────┐       ▼         ▼
          │ Live Telemetry Returned │ ┌─────────────────────────┐
          │ (source: "live")        │ │ Graceful Mock Fallback  │
          └────────────┬────────────┘ └────────────┬────────────┘
                       │                           │
                       ▼                           ▼
          ┌─────────────────────────┐ ┌─────────────────────────┐
          │ 🟢 "Live Weather" Badge │ │ 🟡 "Showing demo data"  │
          └─────────────────────────┘ └─────────────────────────┘
```

1. **Primary Live Weather Source:** When a valid `OPENWEATHER_API_KEY` is provided in `server/.env`, the server queries the live OpenWeatherMap 2.5 API (`/data/2.5/weather` and `/data/2.5/forecast`).
2. **Extracted Metrics:**
   * Current temperature (°C), relative humidity (%), wind speed (m/s), and weather condition.
   * Calculated precipitation probability (`rainProbability` %) derived from hourly precipitation volumes and forecast probability of precipitation (`pop`).
   * 3-day short forecast (Tomorrow, Day After, In 3 Days).
3. **Graceful Fallback Behavior:** If the API key is unconfigured, placeholder, expired, or if the HTTP request times out (6-second threshold), `weatherService.js` automatically serves structured fallback weather data with `"source": "mock"`.
4. **UI Transparency:** The frontend displays a **"🟢 Live Weather"** badge when connected to live APIs, or a **"🟡 Showing demo weather data"** badge during fallback mode.

---

## 11. Crop Disease Detection Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Farmer as 👨‍🌾 Farmer
    participant UI as 📱 Web Client (React 19)
    participant Server as 🖥️ Express Backend (:5000)
    participant ML as 🧠 ML Vision Service (:5001)
    participant Weather as 🌤️ OpenWeatherMap API
    participant DB as 🗄️ Cloud Firestore

    Farmer->>UI: Selects Crop & Captures Leaf Image
    UI->>Server: POST /api/diagnose (Multipart: image, cropId, lat, lon, soilType)
    
    rect rgb(240, 248, 255)
        Note over Server,ML: Real AI Inference
        Server->>ML: POST /predict (leaf buffer, crop metadata)
        alt ML Service Online
            ML-->>Server: Return { disease, confidence, severity, spotRatio, topK }
        else ML Service Offline
            Server->>Server: Run Pixel Color-Space Heuristic (Sharp)
        end
    end

    rect rgb(255, 250, 240)
        Note over Server,Weather: Environmental Context
        Server->>Weather: GET /weather & /forecast (lat, lon)
        Weather-->>Server: Return { temperature, humidity, rainProb, windSpeed }
    end

    rect rgb(240, 255, 240)
        Note over Server: Agronomic Advisory Synthesis
        Server->>Server: generateAdvisory(disease, severity, weather, soilType)
        Server->>Server: getIrrigationAdvice(cropType, soilType, weather)
    end

    Server->>DB: Persist Diagnosis Document (diagnoses collection)
    Server-->>UI: 200 OK (Diagnosis, Confidence, Advice, Irrigation, Weather)
    UI->>Farmer: Render DiagnosisResult (Confidence meter, actions, water advice)
```

---

## 12. Smart Irrigation & Farm Advisory Workflow

### Deterministic Irrigation Advisory Rules (`irrigationService.js`)
AgriSense calculates precision irrigation advice using deterministic rules:

| Condition / Trigger | Recommendation Status | Scientific Rationale |
| :--- | :---: | :--- |
| **Imminent or High Rain** (`rainProbability ≥ 45%` or condition contains rain/thunderstorm) | `Delay` | Delay irrigation to conserve water, avoid nutrient leaching, and prevent root zone waterlogging. |
| **Fast-Draining Soil & High Heat** (`soilType == 'sandy'` and `temperature ≥ 30°C`) | `Recommended` | Sandy soil has low moisture retention; high temperature accelerates transpiration. Light, frequent watering advised. |
| **Heavy Soil & High Humidity** (`soilType in ['clay', 'black']` and (`humidity ≥ 75%` or `temp ≤ 22°C`)) | `Monitor` | Heavy soils hold moisture; elevated humidity reduces evapotranspiration. Check root zone before adding water. |
| **High Water Demanding Crop** (`cropType == 'Rice/Paddy'` and `rainProbability < 20%`) | `Recommended` | Paddy requires standing or consistent soil moisture during vegetative growth. |
| **Intense Heat & Dry Air** (`temperature ≥ 34°C` and `humidity < 40%`) | `Recommended` | High atmospheric vapor deficit causes rapid moisture loss. Early morning or evening irrigation advised. |
| **Moderate Conditions** (Default baseline) | `Monitor` | Soil moisture and weather are balanced. Maintain standard scheduled watering cycle. |

### Contextual Agronomic Advisory Rules (`advisoryService.js`)
1. **Foliar Pathogen Response:** High severity or fungal/bacterial diagnoses trigger alerts to isolate infected plants, sanitize equipment, and avoid overhead watering.
2. **Moisture & Spore Warnings:** Atmospheric humidity `≥ 75%` triggers canopy aeration advisories to prevent fungal spore germination.
3. **Rain-Wash Prevention:** Rain probability `≥ 50%` warns farmers to pause foliar spraying and top-dressing fertilizers.
4. **Spray Drift Caution:** Wind speed `≥ 5 m/s` advises against chemical application to prevent pesticide drift onto neighboring plots.
5. **Heat Scorch Protection:** Temperatures `≥ 35°C` advise against afternoon foliar nutrient sprays.
6. **Soil Drainage Safeguard:** Clay and black soils trigger drainage inspection advisories to prevent root hypoxia.

---

## 13. Supported Regional Languages

AgriSense eliminates linguistic barriers with complete, verified localization across 5 languages:

| Language | Native Script | Language Code | Status |
| :--- | :--- | :---: | :---: |
| **English** | English | `en` | ✅ Full Support (Default) |
| **Telugu** | తెలుగు | `te` | ✅ Full Support |
| **Hindi** | हिन्दी | `hi` | ✅ Full Support |
| **Tamil** | தமிழ் | `ta` | ✅ Full Support |
| **Kannada** | ಕನ್ನಡ | `kn` | ✅ Full Support |

* Translations cover navigation, disease terminology, agronomic advisory, irrigation statuses, error states, and button controls.
* Preferred language is persisted in `localStorage` and synchronized with the farmer's Firestore profile.

---

## 14. Complete Project Folder Structure

```text
AGRISENSE_AI/
├── .gitignore                                 # Git exclusion rules (node_modules, .env, pycache, dist)
├── AgriSense.postman_collection.json          # 12-endpoint automated Postman collection
├── firestore.rules                            # Cloud Firestore production security rules
├── README.md                                  # Comprehensive project documentation
├── test_leaf.jpg                              # Sample leaf image for testing and verification
│
├── client/                                    # Frontend Application (React 19 + Vite)
│   ├── public/                                # Public assets & favicon
│   ├── src/
│   │   ├── assets/                            # Static icons and logos
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── EmptyState.jsx             # Reusable empty data placeholder
│   │   │   │   ├── ErrorBoundary.jsx          # React error boundary wrapper
│   │   │   │   ├── ErrorState.jsx             # Reusable error display component
│   │   │   │   └── LoadingSkeleton.jsx        # Glassmorphic loading skeleton
│   │   │   ├── AlertsView.jsx                 # Regional pest & disease alert feed
│   │   │   ├── DiagnosisResult.jsx            # AI diagnosis, meter, and advisory cards
│   │   │   ├── HistoryView.jsx                # Immutable diagnosis audit log
│   │   │   ├── IrrigationView.jsx             # Smart precision irrigation advisor
│   │   │   ├── ScanLeaf.jsx                   # In-field leaf camera & upload scanner
│   │   │   ├── SettingsView.jsx               # Farmer profile, farm, and crop settings
│   │   │   └── WeatherView.jsx                # Live OpenWeatherMap dashboard
│   │   ├── locales/                           # 5-Language i18n JSON dictionaries
│   │   │   ├── en.json                        # English translation catalog
│   │   │   ├── hi.json                        # Hindi translation catalog
│   │   │   ├── kn.json                        # Kannada translation catalog
│   │   │   ├── ta.json                        # Tamil translation catalog
│   │   │   └── te.json                        # Telugu translation catalog
│   │   ├── services/                          # Frontend service & API integration layer
│   │   │   ├── advisoryService.js             # Client advisory API client
│   │   │   ├── alertsService.js               # Client alerts API client
│   │   │   ├── authService.js                 # Firebase Auth & friendly error mapper
│   │   │   ├── diagnosisService.js            # Multipart image upload & diagnose API client
│   │   │   ├── firestoreService.js            # Firestore CRUD operations for farms/crops/audits
│   │   │   ├── historyService.js              # Diagnosis history API client
│   │   │   └── weatherService.js              # Weather API client with coordinate support
│   │   ├── App.css                            # Glassmorphism design tokens & styles
│   │   ├── App.jsx                            # Root application view controller & navigation
│   │   ├── firebase.js                        # Client Firebase SDK initialization
│   │   ├── i18n.js                            # i18next internationalization configuration
│   │   ├── index.css                          # Global styling resets & typography
│   │   └── main.jsx                           # React 19 application entry point
│   ├── .env.example                           # Frontend environment variable template
│   ├── .oxlintrc.json                         # Fast JS/JSX linter configuration
│   ├── index.html                             # Single Page Application HTML5 entry
│   ├── package.json                           # Frontend dependencies and npm scripts
│   └── vite.config.js                         # Vite build configuration & dev proxy
│
└── server/                                    # Backend REST API Server (Node.js & Express 5)
    ├── config/
    │   └── firebaseAdmin.js                   # Firebase Admin SDK initialization with fallback
    ├── ml_service/                            # AI Computer Vision Microservice (PyTorch/Flask)
    │   ├── inference_server.py                # ViT & Swin-Tiny transfer learning inference service
    │   ├── inspect_crop_vit.py                # ViT model architecture inspector
    │   ├── search_hf.py                       # HuggingFace model hub discovery utility
    │   ├── test_38_classes.py                 # PlantVillage 38-class verification script
    │   ├── test_ensemble.py                   # Multi-model ensemble test suite
    │   ├── test_hf_models.py                  # HuggingFace transformer connectivity test
    │   ├── test_inference.py                  # Standalone image inference test
    │   ├── test_model.py                      # Local model benchmark script
    │   ├── test_vit_models.py                 # ViT performance benchmark script
    │   ├── test_working_model.py              # Working pipeline validation script
    │   └── verify_real_images.py              # Real leaf photo batch evaluation script
    ├── routes/                                # Express REST API Route Handlers
    │   ├── advisory.js                        # POST /api/advisory
    │   ├── alerts.js                          # GET /api/alerts
    │   ├── crops.js                           # POST, GET /api/crops
    │   ├── diagnose.js                        # POST /api/diagnose (Multer image upload)
    │   ├── farmers.js                         # POST, GET /api/farmers
    │   ├── farms.js                           # POST, GET /api/farms
    │   ├── history.js                         # GET /api/history/:cropId
    │   └── weather.js                         # GET /api/weather
    ├── services/                              # Business Logic & Integration Layer
    │   ├── advisoryService.js                 # Deterministic agronomic advisory engine
    │   ├── diagnosisService.js                # ML service bridge + Sharp color-space fallback
    │   ├── diagnosisStore.js                  # In-memory diagnosis history store
    │   ├── irrigationService.js               # Precision irrigation calculation engine
    │   └── weatherService.js                  # OpenWeatherMap client + mock weather fallback
    ├── .env.example                           # Backend environment variable template
    ├── package.json                           # Backend dependencies and npm scripts
    ├── seedAlerts.js                          # Regional pest & disease alert seeder script
    ├── server.js                              # Express server entry point (Port 5000)
    ├── test_apis.js                           # Full backend automated test suite (29 tests)
    └── test_weather_live.js                   # Live & mock weather test runner
```

---

## 15. Technology Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | React 19 (`react`, `react-dom`) | Declarative, component-based user interface |
| **Frontend Build Tool** | Vite 8 | Ultra-fast Hot Module Replacement (HMR) & bundling |
| **Styling & Design** | Vanilla CSS3 (Custom Design System) | Glassmorphism UI tokens, responsive layouts, micro-animations |
| **Internationalization** | `i18next`, `react-i18next` | 5-language regional localization with dynamic switching |
| **Backend Runtime** | Node.js (v18+) | Non-blocking asynchronous server environment |
| **Web API Framework** | Express 5 | Modular REST API routing and middleware |
| **Multipart Handling** | `multer` (v2) | Memory-buffered secure file uploads with size limits |
| **Image Processing** | `sharp` (v0.35) | Server-side image decoding and color-space pixel heuristic |
| **AI / ML Framework** | PyTorch & HuggingFace `transformers` | Vision Transformer (ViT) & Swin-Tiny Transfer Learning inference |
| **ML Microservice** | Python 3.9+ & Flask | Dedicated local image classification service on port 5001 |
| **Authentication** | Google Firebase Authentication | Secure email/password farmer identity management |
| **Database** | Google Cloud Firestore | NoSQL document database for farms, crops, and audit logs |
| **Server Administration** | `firebase-admin` (v14) | Server-side Firestore verification and management |
| **Weather Telemetry** | OpenWeatherMap 2.5 API | Current weather metrics and 3-day short forecasts |
| **Testing & Linting** | Node.js Assertions, Oxlint, Postman | Automated API test suite (29 test cases) and fast linting |

---

## 16. Local Setup Instructions

### Prerequisites
* **Node.js:** v18.0.0 or higher ([Download Node.js](https://nodejs.org/))
* **npm:** v9.0.0 or higher
* **Python (Optional for AI Microservice):** Python 3.9+ with `pip`
* **Git:** Installed and configured

### Step-by-Step Installation

```bash
# 1. Clone the repository
git clone https://github.com/YOUR_GITHUB_USERNAME/AGRISENSE_AI.git
cd AGRISENSE_AI

# 2. Set up Backend Environment
cd server
cp .env.example .env

# 3. Install Backend Dependencies
npm install

# 4. Set up Frontend Environment
cd ../client
cp .env.example .env

# 5. Install Frontend Dependencies
npm install
```

---

## 17. Environment Variable Configuration

### Backend Environment (`server/.env`)
Create `server/.env` based on `server/.env.example`:

```env
# Server Port
PORT=5000

# Allowed CORS Origins (comma-separated for multiple origins)
CORS_ORIGIN=http://localhost:5173

# Python AI Inference Microservice URL
ML_SERVICE_URL=http://127.0.0.1:5001

# OpenWeatherMap API Key (Get free key from https://openweathermap.org/api)
# Note: If left as placeholder or omitted, server automatically uses graceful mock fallback
OPENWEATHER_API_KEY=YOUR_OPENWEATHER_API_KEY

# Optional: Firebase Admin Service Account Credentials (for server-side Firestore)
# FIREBASE_PROJECT_ID=YOUR_FIREBASE_PROJECT_ID
# FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@YOUR_FIREBASE_PROJECT_ID.iam.gserviceaccount.com
# FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY\n-----END PRIVATE KEY-----\n"
```

### Frontend Environment (`client/.env`)
Create `client/.env` based on `client/.env.example`:

```env
# Firebase Web App Configuration (From Firebase Console -> Project Settings -> General)
VITE_FIREBASE_API_KEY=YOUR_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN=YOUR_PROJECT_ID.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=YOUR_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET=YOUR_PROJECT_ID.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=YOUR_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID=YOUR_FIREBASE_APP_ID

# Backend API Base URL (Leave empty in development to use Vite proxy, or set in production)
VITE_API_BASE_URL=
```

> [!NOTE]
> AgriSense is designed to run seamlessly out of the box. If Firebase credentials or OpenWeatherMap keys are omitted during evaluation, both the client and server automatically utilize transparent mock and local storage fallbacks.

---

## 18. Frontend Commands

All commands should be executed inside the `client/` directory:

```bash
# Navigate to frontend directory
cd client

# Install dependencies
npm install

# Start Vite development server (runs on http://localhost:5173)
npm run dev

# Run fast Oxlint code quality verification
npm run lint

# Build optimized production bundle to client/dist
npm run build

# Preview production build locally
npm run preview
```

---

## 19. Backend & ML Service Commands

### Running Express Backend Server
All commands should be executed inside the `server/` directory:

```bash
# Navigate to server directory
cd server

# Install dependencies
npm install

# Start backend in development mode with auto-reload
npm run dev

# Start backend in standard production mode (runs on http://localhost:5000)
npm run start
```

### Seeding Regional Alerts (Optional)
To populate initial regional disease alerts into Firestore:
```bash
cd server
node seedAlerts.js
```

### Running Python AI Vision Microservice (Optional)
To run the local Vision Transformer classification service:
```bash
# Navigate to ML service directory
cd server/ml_service

# Install Python requirements
pip install flask flask-cors torch torchvision transformers pillow

# Start inference server (runs on http://127.0.0.1:5001)
python inference_server.py
```
*(Note: If the Python service is not running, the Express backend automatically activates the Sharp color-space heuristic fallback).*

---

## 20. Automated Testing & Verification

AgriSense includes a complete automated test suite verifying every component, route, and fallback:

### 1. Full Backend API Test Suite (29 Automated Tests)
Run all 29 automated test cases covering health check, validation, CRUD, image diagnosis, weather, advisory, alerts, and history:
```bash
# Ensure backend server is running in another terminal
cd server
node test_apis.js
```

**Test Suite Coverage Summary:**
```text
========================================
Tests Completed: 29 | Passed: 29 | Failed: 0
========================================
✔ GET /api/health (200 status)
✔ POST /api/farmers (Validation & Creation)
✔ GET /api/farmers/:id (200 Success & 404 Not Found)
✔ POST /api/farms (Validation, Soil Type & Creation)
✔ GET /api/farms?farmerId= (Query Filtering)
✔ POST /api/crops (Validation & Creation)
✔ GET /api/crops?farmId= (Query Filtering)
✔ POST /api/diagnose (Missing Image, Missing CropId Validation)
✔ POST /api/diagnose (Multipart Image Analysis & Full Response Schema)
✔ GET /api/weather (Coordinate Validation & Output Verification)
✔ POST /api/advisory (Deterministic Agronomic Advisory Verification)
✔ GET /api/alerts (Regional & Crop Filtering)
✔ GET /api/history/:cropId (Newest-first Sorting & Schema Verification)
```

### 2. Live & Mock Weather Test Suite
Verifies mock fallback, invalid API key handling, and coordinate range checks:
```bash
cd server
node test_weather_live.js
```

### 3. Frontend Code Quality & Linting
```bash
cd client
npm run lint
```

### 4. Postman Collection
Import [`AgriSense.postman_collection.json`](file:///c:/Users/dhanu/OneDrive/Desktop/AGRISENSE_AI/AgriSense.postman_collection.json) into Postman to interactively execute and test all 12 endpoints.

---

## 21. Production Build Instructions

### 1. Building the Frontend
```bash
cd client
npm run build
```
* Generates minified, tree-shaken static assets in `client/dist/`.
* Ready for deployment to any static CDN or web hosting platform.

### 2. Running Backend in Production
```bash
cd server
NODE_ENV=production npm run start
```

---

## 22. Deployment Guide

AgriSense is structured for straightforward deployment across standard cloud providers:

### Frontend Deployment (Vercel / Netlify / Firebase Hosting)
* **Build Command:** `npm run build`
* **Output Directory:** `dist`
* **Environment Variables:** Configure all `VITE_FIREBASE_*` keys and set `VITE_API_BASE_URL` to your production backend URL (e.g., `https://api.agrisense.app`).

### Backend Deployment (Render / Railway / Google Cloud Run / AWS EC2)
* **Environment:** Node.js 18+
* **Build Command:** `npm install`
* **Start Command:** `npm run start`
* **Environment Variables:** Set `PORT=5000`, `CORS_ORIGIN=https://your-frontend-domain.com`, `OPENWEATHER_API_KEY=YOUR_KEY`, and optional Firebase Admin credentials.

### Cloud Database & Security Rules
* Deploy Firestore security rules to your Firebase project:
```bash
firebase deploy --only firestore:rules
```

---

## 23. API Endpoint Documentation

Based strictly on actual backend code implementations:

### 1. Health Check
* **Endpoint:** `GET /api/health`
* **Response (200 OK):**
  ```json
  {
    "status": "success",
    "message": "AgriSense backend is running"
  }
  ```

---

### 2. Farmer Management
* **Endpoint:** `POST /api/farmers`
* **Headers:** `Content-Type: application/json`
* **Body:**
  ```json
  {
    "id": "farmer_uid_123",
    "name": "Ramesh Patel",
    "phone": "+919876543210",
    "email": "ramesh@example.com",
    "preferredLanguage": "hi"
  }
  ```
* **Response (201 Created):**
  ```json
  {
    "id": "farmer_uid_123",
    "message": "Farmer profile created successfully"
  }
  ```

* **Endpoint:** `GET /api/farmers/:id`
* **Response (200 OK):** Returns farmer profile object.

---

### 3. Farm Management
* **Endpoint:** `POST /api/farms`
* **Headers:** `Content-Type: application/json`
* **Body:**
  ```json
  {
    "farmerId": "farmer_uid_123",
    "name": "North Field Plot A",
    "locationLat": 17.385,
    "locationLng": 78.4867,
    "soilType": "loamy"
  }
  ```
  *(Valid `soilType` values: `sandy`, `loamy`, `clay`, `black`)*
* **Response (201 Created):**
  ```json
  {
    "id": "farm_id_456",
    "message": "Farm created successfully"
  }
  ```

* **Endpoint:** `GET /api/farms?farmerId=farmer_uid_123`
* **Response (200 OK):** Array of farm documents matching the farmer ID.

---

### 4. Crop Management
* **Endpoint:** `POST /api/crops`
* **Headers:** `Content-Type: application/json`
* **Body:**
  ```json
  {
    "farmId": "farm_id_456",
    "cropType": "Rice",
    "plantingDate": "2026-06-15",
    "farmSizeAcres": 3.5
  }
  ```
* **Response (201 Created):**
  ```json
  {
    "id": "crop_id_789",
    "message": "Crop created successfully"
  }
  ```

* **Endpoint:** `GET /api/crops?farmId=farm_id_456`
* **Response (200 OK):** Array of crops associated with the specified farm plot.

---

### 5. Leaf Disease Diagnosis
* **Endpoint:** `POST /api/diagnose`
* **Content-Type:** `multipart/form-data`
* **Form Fields:**
  * `image` *(File, required)*: Binary leaf photo (JPEG, PNG, WebP ≤ 10MB).
  * `cropId` *(String, required)*: Identifier of the crop.
  * `cropName` *(String, optional)*: Crop name (e.g., `Rice`, `Tomato`).
  * `lat` *(Number, optional)*: Farm latitude (default: `17.385`).
  * `lon` *(Number, optional)*: Farm longitude (default: `78.4867`).
  * `soilType` *(String, optional)*: Soil classification (default: `loamy`).
* **Response (200 OK):**
  ```json
  {
    "disease": "Rice Leaf Blast (Magnaporthe oryzae)",
    "confidence": 92,
    "severity": "High",
    "spotRatio": 0.32,
    "model": "ViT Transformer (Crop Leaf Diseases Transfer Learning)",
    "topK": [
      { "label": "Rice Leaf Blast (Magnaporthe oryzae)", "confidence": 92 },
      { "label": "Rice Brown Spot (Bipolaris oryzae)", "confidence": 6 },
      { "label": "Healthy Rice Leaf", "confidence": 2 }
    ],
    "advice": [
      "Inspect adjacent Rice plants immediately and isolate or remove heavily diseased foliage to limit spore dispersal.",
      "Consult your local agricultural extension officer or Krishi Vigyan Kendra (KVK) for certified regional management protocols.",
      "High atmospheric moisture (78% humidity) creates conditions favorable for fungal spore germination. Ensure good canopy aeration."
    ],
    "irrigation": {
      "status": "monitor",
      "message": "Clay/Black soils retain moisture well in cooler, humid conditions. Inspect the root zone before adding more water.",
      "reason": "Heavy soil texture with high ambient humidity (78%) and low evaporation."
    },
    "weather": {
      "temperature": 27,
      "humidity": 78,
      "condition": "Scattered Clouds",
      "windSpeed": 3,
      "rainProbability": 20
    }
  }
  ```

---

### 6. Weather & Short Forecast
* **Endpoint:** `GET /api/weather?lat=17.385&lon=78.4867`
* **Response (200 OK):**
  ```json
  {
    "current": {
      "temperature": 28,
      "humidity": 65,
      "condition": "Partly cloudy",
      "windSpeed": 4,
      "rainProbability": 20
    },
    "forecast": [
      { "day": "Tomorrow", "temp": 29, "condition": "Sunny", "rainProbability": 10 },
      { "day": "Day After", "temp": 27, "condition": "Scattered Clouds", "rainProbability": 25 },
      { "day": "In 3 Days", "temp": 30, "condition": "Light Rain", "rainProbability": 55 }
    ],
    "location": {
      "lat": 17.385,
      "lon": 78.4867,
      "name": "Hyderabad"
    },
    "source": "live"
  }
  ```

---

### 7. Standalone Farm Advisory
* **Endpoint:** `POST /api/advisory`
* **Headers:** `Content-Type: application/json`
* **Body:**
  ```json
  {
    "disease": "Tomato Early Blight",
    "severity": "Moderate",
    "weather": { "temperature": 32, "humidity": 70, "rainProbability": 15, "windSpeed": 4 },
    "soilType": "loamy",
    "cropType": "Tomato"
  }
  ```
* **Response (200 OK):** Returns `{ advice: string[], irrigation: object }`.

---

### 8. Regional Pest & Disease Alerts
* **Endpoint:** `GET /api/alerts?region=Telangana&cropType=Rice`
* **Response (200 OK):**
  ```json
  [
    {
      "id": "alert_rice_bph_01",
      "region": "Telangana",
      "cropType": "Rice",
      "disease": "Brown Plant Hopper (BPH)",
      "severity": "Moderate",
      "description": "Moderate incidence of Brown Plant Hopper reported in irrigated paddy tracts. Inspect the base of tillers for hoppers.",
      "createdAt": "2026-08-28T05:30:00.000Z"
    }
  ]
  ```

---

### 9. Diagnosis History Audit Log
* **Endpoint:** `GET /api/history/:cropId` *(Use `all` to retrieve all diagnoses)*
* **Response (200 OK):** Returns past diagnosis records sorted newest first.

---

## 24. Security & Data Integrity

AgriSense follows security best practices across client, server, and cloud tiers:

* **Granular Firestore Security Rules:** Authentication enforcement and hierarchical data validation ensure farmers can read and modify only their own farms and crops.
* **Immutable Audit History:** Diagnosis records in Firestore disallow client-side `update` and `delete` operations (`allow update, delete: if false;`), preserving clinical integrity for agronomic records.
* **Protected Image Pipeline:** Multer enforces a strict 10MB file limit and validates MIME types (`image/*`), protecting the backend against buffer overflow and unverified binary execution.
* **CORS Origin Whitelisting:** Production origins are explicitly whitelisted via `CORS_ORIGIN`, preventing unauthorized cross-origin requests.
* **Zero Secret Leakage:** All API keys, service accounts, and Firebase tokens are managed strictly via environment variables (`.env`) and excluded in `.gitignore`.

---

## 25. GitHub Setup & Contribution Notes

### Repository Guidelines
* **Branching Strategy:**
  * `main` / `master`: Stable, tested production branch.
  * `feature/feature-name`: Feature development branches.
  * `fix/issue-description`: Bug fix branches.
* **Git Hygiene:**
  * Never commit `.env` files or Firebase service account JSON files.
  * Verify tests pass before pushing: `cd server && node test_apis.js`.
  * Verify frontend code quality: `cd client && npm run lint`.

---

## 26. Hackathon Impact & Societal Benefits

AgriSense addresses core United Nations Sustainable Development Goals (**SDG 2: Zero Hunger**, **SDG 6: Clean Water**, and **SDG 13: Climate Action**):

```
       🌱 Zero Hunger (SDG 2)           💧 Clean Water (SDG 6)          🌍 Climate Action (SDG 13)
  ┌──────────────────────────────┐ ┌──────────────────────────────┐ ┌──────────────────────────────┐
  │ Prevents up to 30-40% yield  │ │ Eliminates over-irrigation   │ │ Reduces unnecessary chemical │
  │ loss through early foliar    │ │ by synchronizing soil texture│ │ applications, preserving     │
  │ disease detection & timely   │ │ with real-time precipitation │ │ beneficial soil microbes and │
  │ targeted treatments.         │ │ forecasts.                   │ │ preventing runoff.           │
  └──────────────────────────────┘ └──────────────────────────────┘ └──────────────────────────────┘
```

1. **Economic Empowerment for Smallholders:** Eliminates costly private agricultural consulting fees by providing instant, localized expert guidance on any smartphone.
2. **Water Resource Conservation:** Prevents unnecessary watering cycles ahead of rain events, conserving vital groundwater in water-stressed agricultural belts.
3. **Linguistic Equity:** Native vernacular support ensures that non-English speaking farmers have direct access to modern precision agriculture.
4. **Resilience in Low-Connectivity Regions:** Resilient local storage and fallback algorithms guarantee agricultural advice remains accessible even during rural network outages.

---

## 27. Future Improvements

The following roadmap outlines planned future expansions beyond the current hackathon version:

* [ ] **Native Mobile Application (React Native / Flutter):** Offline-first architecture with SQLite caching and background sync for completely disconnected farm environments.
* [ ] **IoT LoRaWAN Soil Probe Sync:** Direct integration with hardware soil moisture, electrical conductivity (EC), and NPK sensors via MQTT.
* [ ] **Drone & Satellite Multispectral Imagery:** Ingesting drone-captured NDVI (Normalized Difference Vegetation Index) maps to identify field stress zones at scale.
* [ ] **Vernacular Voice Assistant:** Multi-dialect Speech-to-Text (STT) and Text-to-Speech (TTS) conversational interface for illiterate or low-literacy farmers.
* [ ] **Government Mandi / APMC Market Integration:** Real-time Minimum Support Price (MSP) and local market commodity rates linked to registered crop profiles.

---

## 28. Team Members & Roles

| Name | Role | Responsibilities | GitHub / Contact |
| :--- | :--- | :--- | :--- |
| **[Team Lead Name]** | Team Lead & Full-Stack Architect | Full-stack architecture, Express API, Firebase integration | [@GitHub_Username](https://github.com) |
| **[AI/ML Specialist Name]** | AI / ML Vision Engineer | Vision Transformer pipelines, model routing, PyTorch microservice | [@GitHub_Username](https://github.com) |
| **[Frontend Developer Name]** | Frontend & UI/UX Developer | React 19 SPA, Glassmorphism design system, i18n localization | [@GitHub_Username](https://github.com) |
| **[Agronomy & QA Lead Name]** | Agronomy Research & QA | Agronomic rule logic, test automation suite, Postman collection | [@GitHub_Username](https://github.com) |

---

## 29. License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for full details.

Developed with 💚 for the **Smart Agriculture Hackathon 2026**.
