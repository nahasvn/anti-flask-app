# Temporal Citadel — Flask Login App

A Flask authentication web application featuring a cinematic **Loki Climax Scene** background (animated walking Loki silhouette heading toward the glowing Yggdrasil Temporal Nexus, layered with poster artwork and optional MP4/WebM video loop playback).

## Features

- **Login & Registration** (`/login`, `/register`, `/logout`, `/dashboard`) backed by SQLite (`instance/tva_citadel.db`) and Werkzeug PBKDF2 password hashing.
- **CSRF & Session Protection** on all state-changing forms.
- **Cinematic Background Stack**:
  - **Built-in Living Climax Scene** (`static/js/scene.js`): 60fps HTML5 `<canvas>` animation of Loki walking forward along the glowing temporal walkway toward Yggdrasil, complete with curved golden horns, billowing emerald cape, glowing timeline strands, and cosmic embers.
  - **Poster Artwork** (`static/images/loki-climax.png`): Immediate visual fallback behind the canvas and `<video>` poster.
  - **Video Loop Support**: Drop your own `loki-climax.mp4` or `loki-climax.webm` into `static/videos/`, or click **Load Video** in the bottom-right HUD to preview a local `.mp4`/`.webm` file directly in the browser.

## Quick Start

```powershell
python -m pip install -r requirements.txt
python app.py
```

Then open `http://127.0.0.1:5000` in your browser.

### Demo Credentials

- **Variant ID:** `loki`
- **Access Key:** `GloriousPurpose`

## Running Tests

```powershell
pytest
```
