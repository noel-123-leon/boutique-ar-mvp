# Boutique AR Room & Smart Mirror MVP (Phase 1)

This repository contains the local, full-stack Proof of Concept (PoC) for a luxury boutique **AR Virtual Try-On "Magic Mirror" Room**. The system isolates complex real-time body tracking onto a local workstation, allowing store staff to control what a customer sees on an ambient display wall using a tablet dashboard.

---

## 🏗️ System Architecture & Workflow

The MVP splits the workflow into three tightly integrated layers:

1. **The Controller (Tablet Dashboard):** A web interface used by boutique staff to navigate the dress inventory and select items.
2. **The Backend Coordinator:** A high-performance FastAPI server managing WebSocket pipelines to instantly sync actions between the tablet and the mirror display.
3. **The Immersive Mirror Screen:** A front-facing display utilizing client-side webcam tracking via MediaPipe to measure a customer's proportions, rendering a scaled 3D garment overlay using Three.js.
