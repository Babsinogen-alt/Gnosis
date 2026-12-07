<p align="center">
  <img src="icon-192.png" alt="Gnosis Logo" width="96" height="96" style="border-radius:22px" />
</p>

<h1 align="center">Gnosis</h1>

<p align="center">
  <strong>A calm, offline-first personal life &amp; Bible study Progressive Web App (PWA)</strong><br />
  Blessings Journal · Spiritual Habits · Meetings &amp; Family Worship · Field Ministry &amp; Pioneer Companion · Bible Study · Study Library · Events · Song Lab · Talk Prep
</p>

<p align="center">
  <a href="https://babsinogen-alt.github.io/Gnosis/"><strong>🚀 Launch Live App on GitHub Pages</strong></a>
</p>

---

## ✨ Try Gnosis Right From GitHub

Once merged to `main`, Gnosis is served directly through **GitHub Pages** as an installable Progressive Web App:

👉 **Live App URL:** [**https://babsinogen-alt.github.io/Gnosis/**](https://babsinogen-alt.github.io/Gnosis/)

- **Instant 1-Click Sample Workspace:** On first launch, click **"✨ Load sample workspace"** on the Home dashboard (or in **Settings → Load sample data**) to test realistic blessings, habits, meeting notebooks, ministry logs, Bible notes, convention checklists, and a talk outline.
- **Installable on Phone &amp; Desktop:** Open the link in Safari (iOS → *Share → Add to Home Screen*) or Chrome/Edge (Android/Desktop → *Install Gnosis App*) to run it in standalone full-screen mode — **100% offline**.
- **Zero Accounts, Zero Cloud Lock-in:** Every note, reflection, habit check-in, ministry record, and audio file stays strictly in your browser (`localStorage` + `IndexedDB`). Export or restore a portable `.json` backup anytime.
- **Optional Local PIN Lock:** Protect blessings, prayers, and return-visit notes with a 4-digit PIN that is stored only on your device.

---

## 🧭 Core Modules

| Module | What You Can Do |
| :--- | :--- |
| **🏠 Home Dashboard** | Year text, configurable Midweek / Weekend / Family Worship schedule cards, live workspace stats, today's habit check-ins, ministry snapshot, upcoming event countdowns, and recent activity. |
| **✎ Count Your Blessings** | Categorised reflections (*Answered Prayer, Gratitude, Encouragement, Scripture, Ministry, Family*), favourites, text filter, voice dictation, and automatic scripture detection. |
| **🌱 Spiritual Habits** | Daily, weekly, and monthly routines with streak counters, a 14-day consistency bar, and quick +/− check-ins. |
| **📘 Meetings &amp; Family Worship** | Structured **Midweek** notebooks (*Treasures from God's Word*, Spiritual Gems, *Apply Yourself to the Field Ministry*, *Living as Christians*, CBS), **Weekend** notebooks (public talk + paragraph-by-paragraph *Watchtower* study), and a **Family Worship** planner with an idea bank and log. |
| **⏱ Field Ministry &amp; Pioneer Companion** | Monthly service report, pioneer hour goal with progress bar, a **live ministry timer that keeps running while you browse**, return-visit &amp; Bible-study organiser (next visit, publication, lesson, next question), and a quick scripture toolbox. |
| **📜 Deep Bible Study** | 66-book reference parser with **JW Library / JW.org Study Bible** deep links, offline verse caching, 4-colour highlights, cross-references, reading plan, and a 4-stage Scripture Memory tracker. |
| **📖 Personal Study Library** | Colour-coded notebooks, live preview, tags, favourites, an automatic cross-app **Scripture Index**, and an offline recordings hub. |
| **📅 Events &amp; JW.org Sync** | Convention, assembly, and meeting organisers with day countdowns, session notes, checklists, and **JW.org convention import** (with offline paste fallback). |
| **🎵 Joyful Song Lab** | Lyrics, chord/arrangement ideas, external links, custom playlists, and **on-device offline audio playback** via IndexedDB. |
| **🎤 Talk &amp; Student Assignment Prep** | Timed outlines, *th* brochure counsel point, illustrations, rehearsal checklists, status badges, offline voice practice, and a **rehearsal stopwatch** with an overtime warning. |
| **🔍 Global Search (`⌘K` / `Ctrl+K`)** | Instant cross-workspace search across blessings, habits, meetings, ministry, notebooks, cached verses, Bible notes, events, songs, and talks. |
| **⚙ Settings** | App name, congregation schedule (meeting days &amp; times), pioneer role &amp; monthly goal, light/dark theme, large-text mode, JSON backup &amp; restore, sample data, and the optional PIN lock. |

---

## 🔗 Scripture Everywhere

Type a reference anywhere — `John 3:16`, `1 Cor 13:4-7`, `ps 23:1`, `Rev 21:3,4` — and Gnosis recognises it, links it to the **JW Library app** (or the JW.org *NWT Study Edition* in the browser), and adds it to the cross-app **Scripture Index** so you can see every note, meeting, and return visit where you used it.

---

## 🛠 Project Structure

```text
Gnosis/
├── index.html               # App shell, SVG navigation, mobile tab bar, PIN overlay & PWA metadata
├── manifest.webmanifest     # Standalone PWA manifest & app icons
├── sw.js                    # Offline-first Service Worker asset cache (gnosis-v4)
├── .nojekyll                # Clean static serving on GitHub Pages
├── icon-192.png             # App icon (192×192)
├── icon-512.png             # High-res app & Apple Touch icon (512×512)
├── css/
│   └── styles.css           # Responsive warm-light & calm-dark design system
└── js/
    ├── store.js             # Local-first data store (gnosis.db.v3), IndexedDB audio, Scripture Index & demo seeder
    ├── scripture.js         # 66-book Bible reference parser, JW Library / WOL deep links & auto-detection
    ├── voice.js             # Speech-to-text dictation, offline audio recorder & detected-scripture renderer
    ├── sync.js              # JW.org convention/assembly parser & importer
    ├── views.js             # Home dashboard, Blessings Journal & Habits views
    ├── views2.js            # Study Library, Events & Song Lab views
    ├── views3.js            # Talk Prep, Global Search & Settings views
    ├── meetings.js          # Midweek, Weekend & Family Worship notebooks
    ├── ministry.js          # Service log, pioneer goal, live timer, return visits & scripture toolbox
    ├── bible.js             # Bible study view, offline verse cache & memory tools
    └── app.js               # Hash router, theme/font manager, PIN lock & PWA install handler
```

---

## 💻 Run Locally

No build step or dependencies required. Serve the root folder with any static HTTP server:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080` in your browser.
