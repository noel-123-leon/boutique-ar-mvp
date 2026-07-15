# Boutique AR Room & Smart Mirror MVP (Phase 1)

This repository contains the local, full-stack Proof of Concept (PoC) for a luxury boutique **AR Virtual Try-On "Magic Mirror" Room**. The system isolates complex real-time body tracking onto a local workstation, allowing store staff to control what a customer sees on an ambient display wall using a tablet dashboard.

---

## 🏗️ System Architecture & Workflow

The MVP splits the workflow into three tightly integrated layers:

1. **The Controller (Tablet Dashboard):** A web interface used by boutique staff to navigate the dress inventory and select items.
2. **The Backend Coordinator:** A high-performance FastAPI server managing WebSocket pipelines to instantly sync actions between the tablet and the mirror display.
3. **The Immersive Mirror Screen:** A front-facing display utilizing client-side webcam tracking via MediaPipe to measure a customer's proportions, rendering a scaled 3D garment overlay using Three.js.

[Staff Tablet Interface] ──(WebSocket Event)──> [FastAPI Router]
│
(Broadcast Selection)
▼
[Ambient Screen/Mirror] <──(Real-time Canvas)── [Three.js + MediaPipe]

---

## 💻 Tech Stack & Frameworks

* **Backend Engine:** Python 3.12+, FastAPI, Uvicorn (Asynchronous server layer)
* **Real-time Sync:** WebSockets (Low-latency bidirectional communication)
* **Database Ledger:** PostgreSQL (Relational management for Dress SKUs, dimensions, and customer measurements)
* **Computer Vision:** MediaPipe JavaScript Pose Tracking (`@mediapipe/pose` for browser-native skeletal mapping)
* **3D Graphics Engine:** Three.js / WebGL (For parsing and scaling `.glb` / `.gltf` digital fabric assets)
* **User Interfaces:** HTML5, TailwindCSS, Native JavaScript ESM

---

## 🗺️ Phase 1 Development Steps

### Step 1: Core Scaffolding & Database Setup
* Define PostgreSQL schemas for `dresses` catalog and `customer_sessions`.
* Build standard FastAPI REST endpoints to query available inventory.

### Step 2: The WebSocket Communication Layer
* Implement a stateful connection manager in FastAPI to bind the active AR room instance to the control tablet.
* Build test payloads to handle change events seamlessly.

### Step 3: Local Camera Integration & Body Tracking
* Scaffold the Mirror web application.
* Initialize local camera feeds and parse real-time landmark matrices (Shoulder-to-Shoulder coordinates) via MediaPipe.

### Step 4: 3D Asset Integration & Live Rendering
* Embed the Three.js viewport into the screen canvas.
* Connect WebSocket triggers to dynamically clear, swap, and scale 3D clothing items directly over the tracked human frame.

---

## 🚀 Future Roadmap
* **Phase 2:** Modular dress customizations (necklines, sleeve changes via tablet input).
* **Phase 3:** API linkage to a dedicated custom Boutique ERP system for automated tailoring pattern (`.dxf`) extraction.
