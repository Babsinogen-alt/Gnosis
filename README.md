<p align="center">
  <img src="icon-192.png" alt="Gnosis Logo" width="96" height="96" style="border-radius:22px" />
</p>

<h1 align="center">Gnosis</h1>

<p align="center">
  <strong>A calm, offline-first personal life &amp; Bible study Progressive Web App (PWA)</strong><br />
  Journal · Spiritual Habits · Deep Bible Study · Notebooks · Events &amp; Checklists · Song Lab · Talk Preparation
</p>

<p align="center">
  <a href="https://babsinogen-alt.github.io/Gnosis/"><strong>🚀 Launch Live App on GitHub Pages</strong></a>
</p>

---

## ✨ Test Gnosis Right From GitHub

Once merged to `main`, Gnosis is served directly through **GitHub Pages** as an installable Progressive Web App:

👉 **Live App URL:** [**https://babsinogen-alt.github.io/Gnosis/**](https://babsinogen-alt.github.io/Gnosis/)

- **Instant 1-Click Sample Workspace:** On first launch, click **"✨ Load sample workspace"** on the Home dashboard (or in **Settings → Load sample data**) to immediately test realistic journal reflections, habit streaks, Bible study notes, convention checklists, and a talk outline.
- **Installable on Phone &amp; Desktop:** Open the link in Safari (iOS → *Share → Add to Home Screen*) or Chrome/Edge (Android/Desktop → *Install Gnosis App*) to run it in standalone full-screen mode — **100% offline**.
- **Zero Accounts, Zero Cloud Lock-in:** Every note, reflection, habit check-in, and audio file stays strictly in your browser (`localStorage` + `IndexedDB`). Export or restore a portable `.json` backup anytime.

---

## 🧭 Core Modules

| Module | What You Can Do |
| :--- | :--- |
| **🏠 Home Dashboard** | Time-aware personal greeting, live workspace stats, quick-action tiles, today's habit check-ins, upcoming event countdowns, and recent activity feed. |
| **✎ Blessings Journal** | Categorised entries (*Gratitude, Prayer, Encouragement, Scripture, Ministry, Family*), favourites filter, and instant text filtering. |
| **🌱 Habits Tracker** | Daily, weekly, and monthly spiritual/personal routines with streak counters and a 14-day visual consistency bar. |
| **📜 Deep Bible Study** | Scripture &amp; chapter lookup linked to the **JW.org Study Bible** (Watchtower Online Library), offline verse caching, 4-colour verse highlights, cross-references, reading plan, and a 4-stage Scripture Memory tracker. |
| **📖 Study Notebooks** | Custom colour-coded notebooks (*Personal Study, Midweek &amp; Weekend, Ministry &amp; Gems*), live preview pane, tags, and automatic local saving as you type. |
| **📅 Events &amp; JW.org Sync** | Convention, assembly, and meeting organisers with day countdowns, session notes, checklists, and **JW.org convention import** (with offline paste fallback). |
| **🎵 Song Lab** | Lyrics, chord/arrangement ideas, external links, custom playlists, and **on-device offline audio playback** via IndexedDB. |
| **🎤 Talk Prep Assistant** | Multi-section talk outlines, timing targets, illustrations, rehearsal checklists, status badges (*draft / in progress / ready*), and an interactive **rehearsal stopwatch** that alerts when over time. |
| **🔍 Global Search (`⌘K` / `Ctrl+K`)** | Instant cross-workspace search across journal entries, habits, notebooks, cached verses, Bible study notes, events, songs, and talks. |

---

## 🛠 Project Structure

```text
Gnosis/
├── index.html               # App shell, SVG navigation, mobile tab bar & PWA metadata
├── manifest.webmanifest     # Standalone PWA manifest & app icons
├── sw.js                    # Offline-first Service Worker asset cache
├── .nojekyll                # Clean static serving on GitHub Pages
├── icon-192.png             # App icon (192×192)
├── icon-512.png             # High-res app & Apple Touch icon (512×512)
├── css/
│   └── styles.css           # Responsive warm-light & calm-dark design system
└── js/
    ├── store.js             # Local-first data store, IndexedDB audio & demo seeder
    ├── sync.js              # JW.org convention/assembly parser & importer
    ├── views.js             # Home dashboard, Journal & Habits views
    ├── views2.js            # Notebooks, Events & Song Lab views
    ├── views3.js            # Talk Preparation, Global Search & Settings views
    ├── bible.js             # WOL Scripture parser, offline verse cache & memory tools
    └── app.js               # Hash router, theme manager & PWA install handler
```

---

## 💻 Run Locally

No build step or dependencies required. Serve the root folder with any static HTTP server:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080` in your browser.
