<p align="center">
  <img src="icon-192.png" alt="Gnosis Logo" width="96" height="96" style="border-radius:22px" />
</p>

<h1 align="center">Gnosis</h1>

<p align="center">
  <strong>A calm, offline-first personal life &amp; Bible study Progressive Web App (PWA)</strong><br />
  Blessings Journal · Spiritual Habits · Meetings &amp; Family Worship · Field Ministry &amp; Pioneer Companion · Bible Study · Study Library · Events · Song Lab · Talk Prep
</p>

<p align="center">
  <a href="https://babsinogen-alt.github.io/Gnosis/"><strong>Launch the live app on GitHub Pages</strong></a>
</p>

---

## Try Gnosis Right From GitHub

Gnosis is served directly through **GitHub Pages** as an installable Progressive Web App:

**Live app:** <https://babsinogen-alt.github.io/Gnosis/>

- **Guided first-run setup:** A one-minute wizard sets your name, ministry role, congregation schedule, theme, and text size. You can skip it or run it again from **Settings → Guided setup**.
- **Instant sample workspace:** Click **Load sample workspace** on the Home dashboard (or in **Settings → Load sample data**) to explore realistic blessings, habits, meeting notebooks, ministry logs, Bible notes, convention checklists, and a talk outline.
- **Installable on phone and desktop:** Open the link in Safari (iOS: *Share → Add to Home Screen*) or Chrome/Edge (Android/Desktop: *Install Gnosis App*) to run it full-screen, **100% offline**.
- **Zero accounts, zero cloud lock-in:** Every note, reflection, habit check-in, ministry record, and audio file stays in your browser (`localStorage` + `IndexedDB`). Export or restore a portable `.json` backup anytime.
- **Optional local PIN lock:** Protect blessings, prayers, and return-visit notes with a 4-digit PIN stored only on your device.

---

## Core Modules

| Module | What You Can Do |
| :--- | :--- |
| **Home** | Greeting, year text, a quiet "Today" strip counting down to Midweek, Weekend, and Family Worship (plus Memorial and Circuit Overseer visit), four quick actions, today's habit check-ins, upcoming events and return visits, a blessing to remember, and a one-line summary of your month. |
| **Insights** | Trends calculated on your device: blessings in the last 30 days, habit consistency, six months of ministry hours, a 14-day habit heat strip, blessings by category, and Bible reading-plan progress. |
| **Count Your Blessings** | Categorised reflections (*Answered Prayer, Jehovah's Hand, Encouragement, Scripture, Ministry, Spiritual Family, Convention / Assembly, Creation & Gratitude*), favourites, text filter, voice dictation, and automatic scripture detection. |
| **Spiritual Habits** | Daily, weekly, and monthly routines with streak counters, a 14-day consistency bar, and quick +/− check-ins. |
| **Meetings & Family Worship** | Structured **Midweek** notebooks (*Treasures from God's Word*, Spiritual Gems, *Apply Yourself to the Field Ministry*, *Living as Christians*, CBS), **Weekend** notebooks (public talk + paragraph-by-paragraph *Watchtower* study), and a **Family Worship** planner with an idea bank and log. Each notebook prints as a clean notes page. |
| **Field Ministry & Pioneer Companion** | Monthly service report, pioneer hour goal with progress bar, a **live ministry timer that keeps running while you browse**, return-visit & Bible-study organiser (next visit, publication, lesson, next question), a quick scripture toolbox, and a printable monthly report. |
| **Deep Bible Study** | 66-book reference parser with **JW Library / JW.org Study Bible** deep links, offline verse caching, 4-colour highlights, cross-references, reading plan, and a 4-stage Scripture Memory tracker. |
| **Personal Study Library** | Colour-coded notebooks, live preview, tags, favourites, an automatic cross-app **Scripture Index** (`#/notes/index`), and an offline recordings hub. |
| **Events & JW.org Sync** | Convention, assembly, and meeting organisers with day countdowns, session notes, checklists, and **JW.org convention import** (with offline paste fallback). |
| **Joyful Song Lab** | Lyrics, chord/arrangement ideas, external links, custom playlists, and **on-device offline audio playback** via IndexedDB. |
| **Talk & Student Assignment Prep** | Timed outlines, *th* brochure counsel point, illustrations, rehearsal checklists, status badges, offline voice practice, a **rehearsal stopwatch** with an overtime warning, and a print-ready outline. |
| **Search & commands (`⌘K` / `Ctrl+K`)** | Instant cross-workspace search plus quick actions (new blessing, note, talk, meeting notebook; log ministry; toggle theme; print the monthly report), arrow-key navigation, and scripture shortcuts: type `John 3:16` to open it in Gnosis or JW Library. |
| **Settings** | App name, congregation schedule (meeting days & times), pioneer role & monthly goal, light/dark theme, large-text mode, guided setup, JSON backup & restore, sample data, and the optional PIN lock. |

---

## Scripture Everywhere

Type a reference anywhere — `John 3:16`, `1 Cor 13:4-7`, `ps 23:1`, `Rev 21:3,4` — and Gnosis recognises it, links it to the **JW Library app** (or the JW.org *NWT Study Edition* in the browser), and adds it to the cross-app **Scripture Index** so you can see every note, meeting, and return visit where you used it.

---

## Design

- **Cool slate and teal** surfaces with a single warm gold accent reserved for scripture, the year text, and favourites.
- **Times New Roman** for titles, scripture, and everything you write, falling back to a bundled metric-compatible serif (Tinos) on devices that do not ship it; **Inter** for buttons, menus, and labels. Both are bundled in `fonts/` so they work offline.
- **One consistent icon family** (inline SVG, `js/icons.js`) instead of platform emoji.
- Light and dark themes, large-text mode, keyboard focus rings, reduced-motion support, and print stylesheets.

---

## Project Structure

```text
Gnosis/
├── index.html               # App shell, grouped sidebar, mobile tab bar, PIN overlay & PWA metadata
├── manifest.webmanifest     # Standalone PWA manifest & app icons
├── sw.js                    # Offline-first Service Worker asset cache (gnosis-v5)
├── .nojekyll                # Clean static serving on GitHub Pages
├── icon-192.png             # App icon (192×192)
├── icon-512.png             # High-res app & Apple Touch icon (512×512)
├── css/
│   └── styles.css           # Design tokens, components, responsive layout, dark theme & print styles
├── fonts/                   # Bundled Tinos (serif) & Inter (sans) woff2 files + SIL OFL licences
└── js/
    ├── store.js             # Local-first data store (gnosis.db.v3), IndexedDB audio, Scripture Index & demo seeder
    ├── scripture.js         # 66-book Bible reference parser, JW Library / WOL deep links & auto-detection
    ├── icons.js             # Inline SVG icon set
    ├── voice.js             # Speech-to-text dictation, offline audio recorder & detected-scripture renderer
    ├── sync.js              # JW.org convention/assembly parser & importer
    ├── views.js             # Home dashboard, Blessings Journal & Habits views
    ├── views2.js            # Study Library, Events & Song Lab views
    ├── views3.js            # Talk Prep, Search & command palette, Settings views
    ├── meetings.js          # Midweek, Weekend & Family Worship notebooks
    ├── ministry.js          # Service log, pioneer goal, live timer, return visits & scripture toolbox
    ├── bible.js             # Bible study view, offline verse cache & memory tools
    ├── print.js             # Print layouts for talk outlines, meeting notes & the monthly ministry report
    ├── insights.js          # Insights dashboard
    ├── setup.js             # Guided first-run setup wizard
    └── app.js               # Hash router, theme/font manager, PIN lock & PWA install handler
```

---

## Run Locally

No build step or dependencies required. Serve the root folder with any static HTTP server:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080` in your browser.
