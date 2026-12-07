# Gnosis — a personal, offline-first life lab

A careful redesign of the idea behind **joyfulworkslab.app/platform**, built as a single
installable web app (PWA) that runs **100% offline** and keeps every byte of your data
**on your own device only**.

## Critical analysis of the reference app (joyfulworkslab.app)

**What it does well**
- One clear domain: personal spiritual-life organization (journal of blessings, habits, study notes, meeting/event notebooks, song lab, talk-prep assistant).
- Fast "quick actions" from a home dashboard; gentle, encouraging tone.
- Several capture formats (text, habits, checklists, media) instead of one rigid form.

**Where it falls short (and how this app answers)**
1. **Requires an account and the internet.** Nothing works offline; all data lives on someone else's server.
   → *My Joy Lab is offline-first (service worker + local storage), needs no account, and your data never leaves the device.*
2. **Sponsored ads inside a personal/spiritual tool** (banner ads with tracking tokens on the home and music pages).
   → *No ads, no trackers, no third-party requests — ever.*
3. **Community features** (shared songs, artist connect) that need a server and other users — not actually "personal".
   → *Single-user by design; your song library is yours alone (ideas, lyrics, links, and audio files stored on-device).*
4. **No data portability story.** Lock-in with no export/import.
   → *One-click JSON export/import backup, plus erase-everything control in Settings.*
5. **Generic, one-size-fits-all** — same experience for everyone, with feature bloat (an "advertise" page inside a private journal).
   → *Personalized (your name in greetings, your app name), calm single-purpose design, and extras the reference lacks.*
6. **No global search, no dark mode, unclear offline behavior.**
   → *⌘K/Ctrl+K global search across everything, light/dark themes, explicit offline indicator, installable on phone and desktop.*

## Feature parity + "even more"

| Reference app | My Joy Lab |
| --- | --- |
| Count Your Blessings journal | ✅ Journal with categories, favourites, filters |
| Spiritual Habits (daily/weekly/monthly) | ✅ Habits with targets, streaks, 14-day history |
| Study notes / library | ✅ Notes with notebooks, tags, autosave |
| Meeting / convention / assembly notebooks | ✅ Events with countdowns, notes, checklists |
| Joyful Song Lab | ✅ Song ideas, lyrics, links, playlists, favourites **+ audio files stored on-device that play offline** |
| Talk Preparation Assistant | ✅ Talk prep with outline sections, illustrations, checklist, status **+ practice timer** |
| Home quick actions | ✅ Dashboard with greeting, today's habits, upcoming events, recent activity, saved blessing |
| — | ➕ Global search (⌘K), dark mode, JSON backup/restore, offline PWA installable on phone & laptop, responsive design |

## What's new in Gnosis (v2)

1. **Renamed to Gnosis** — everywhere (app, manifest, backups, greetings).
2. **JW.org integration (Events):**
   - "🔄 Sync from JW.org" imports conventions & assemblies currently published on
     jw.org (`jw.org/en/jehovahs-witnesses/conventions/`, `events.jw.org/en`) into your Events.
   - Imported items are tagged **JW.org**, cached on-device, and **remain fully available offline**.
   - If the browser blocks the direct cross-origin fetch, paste the JW.org page text into the fallback box.
   - Last-sync status is shown on the Events page.
3. **Deep Bible study (new 📜 Bible study section):**
   - Verse/chapter lookup (e.g. `John 3:16`) with a direct **Open in JW.org Study Bible** link (WOL, NWT Study Edition).
   - "Try fetching from JW.org" caches verse text on-device; a paste fallback guarantees offline access to any verse you've viewed. Cached verses are listed and searchable.
   - Per-verse study notes, cross-references, tags and **color highlights** — all local.
   - Personal **reading plan** with progress, and a **scripture memory list** with self-rated mastery levels.
   - Bible studies and cached verses are included in global ⌘K search.

## Run it

Any static server works. From this folder:

```
python3 -m http.server 8080
```

Then open `http://localhost:8080`, and use **Add to Home Screen / Install** to get the
offline app. After the first load it works with the internet fully off.

## Files
- `index.html`, `css/styles.css` — app shell & design
- `js/store.js` — local-first data layer (localStorage + IndexedDB for audio)
- `js/views.js`, `js/views2.js`, `js/views3.js` — Home, Journal, Habits, Notes, Events, Songs, Talks, Search, Settings
- `js/app.js` — router & app chrome
- `sw.js`, `manifest.webmanifest`, `icon-*.png` — offline PWA packaging
