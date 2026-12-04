<div align="center">
  <img src="./assets/img/banner.png" alt="ThuysMao Portfolio Banner">
  <br />
  <img src="./assets/favico/icon.png" alt="Logo" width="100" height="100">

  # ThuysMao Portfolio — v3.0 ✨

  *A multi-edition interactive web portfolio featuring 50/50 smart layout routing, bespoke intros, real-time Discord WebSocket & collectibles sync, CS2 Level 10 / 29K+ telemetry, and dual Light/Dark themes.*

  [![Version](https://img.shields.io/badge/Release-v3.0-38bdf8?style=for-the-badge)](https://github.com/ThuysMao/me-site)
  [![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Glossary/HTML5)
  [![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/en-US/docs/Glossary/CSS)
  [![JavaScript](https://img.shields.io/badge/JavaScript-323330?style=for-the-badge&logo=javascript&logoColor=F7DF1E)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

  <br />
  <a href="https://thuysmao.com/"><strong>➥ Live Website (thuysmao.com)</strong></a>
</div>

<br />

## 🎨 3 Distinct Editions & Smart 50/50 Routing (v3.0)

Visitors arriving at `/` are automatically routed **50% / 50%** between the **Bento Dashboard** and **Esports HUD** (both defaulting to Daylight Mode), and can switch instantaneously among all 3 editions via the bottom-left switcher:

1. **Modern Bento Dashboard (`index-bento.html`)** — Zero-scroll `100dvh` frosted Bento Grid with a **Spatial Glass Lockscreen & Dynamic Island intro**, animated Discord Profile Effect (`Hunny Bunnies`), live bio/join-date/connections sync, interactive Vinyl Audio Studio, CS2/Valorant telemetry, and 1-click CS2 Config.
2. **Pro Esports Telemetry HUD (`index-esports.html`)** — Zero-scroll `100dvh` 3-column tactical arena showcase with an **armored Blast-Door & CS2 Crosshair Lock-On intro**, symmetrical Faceit Level 10 (`2,583 ELO`) & CS2 Premier (`29,037`) combat telemetry, and tactical audio deck.
3. **OG Version (`index.html?view=og`)** — Classic Makoto Shinkai rain & poem water-ripple intro, zero-jitter 3D tilt frosted card, dynamic music-synced wallpapers (`H.png` / `H2.png`), and animated Discord Profile Effect.

> 📦 **Legacy Archive**: The previous pre-v3.0 release snapshot is preserved cleanly inside [`./backup-og-version/`](./backup-og-version/).

## ✨ Highlights in v3.0

- 🎬 **3 Bespoke Layout Intros**: Spatial Lockscreen (Bento), Tactical Blast-Door Crosshair Calibration (Esports), and Shinkai Rain & Water Ripple (OG Version).
- ⚡ **Real-Time Discord Presence & Profile Sync**: Powered by **Lanyard WebSocket (`wss://api.lanyard.rest/socket`)** + Discord profile metadata — syncing live status, Spotify progress bar, animated **Profile Effects** (APNG intro + loop), Bio, Snowflake join date, Clan tag (`NTMG`), and verified Steam/GitHub connections.
- ☀️ **Independent Light & Dark Themes**: Per-edition theme memory (`Light Mode` default on Bento & Esports, `Dark Mode` default on OG Version) with theme-locked CS2 Premier rating badges.
- 🎯 **CS2 Pro Config & Battlestation**: Centralized configuration in `assets/js/site-enhancements.js` (`1.23 @ 800 DPI`, `984 eDPI`, `1440×900 16:10 @ 240Hz`, crosshair, viewmodel, launch options, and 1-click Copy).

## 🚀 Local Setup

Serve the repository with any static HTTP server:

```sh
python -m http.server 8000
# or
npx http-server -p 8000
```

Then open:
- `http://localhost:8000/` (50/50 Bento or Esports)
- `http://localhost:8000/index-bento.html` (Bento Dashboard)
- `http://localhost:8000/index-esports.html` (Esports Telemetry HUD)
- `http://localhost:8000/index.html?view=og` (OG Version)

---

<div align="center">
  <p>&copy; 2026 THUYSMAO. Built from the ground up. All rights reserved.</p>
</div>
