# Punishment Tracker

A simple, offline iPhone-friendly app for a parent to track one kid's **chores, points, rewards, and punishments** — all in one place.

- **Points** are earned by completing chores and spent on rewards.
- **Rewards** can be redeemed, postponed (put on hold), or restored.
- **Punishments** can carry an optional point penalty and/or a timed duration.
- The **Home** screen always surfaces pending chores, postponed rewards, and active punishments at a glance.

Built as a **React PWA** (installable on your phone's home screen) with all data stored **locally on the device** — no accounts, no internet, no external APIs.

> ⚠️ Data lives only on this device/browser. Clearing browser data or deleting the app will erase it. (Export/import backup can be added later.)

---

## Run it locally

```bash
npm install
npm run dev        # open the printed localhost URL
npm run build      # production build into dist/
npm run preview    # preview the production build
```

Requires Node 18+ (built with Node 20/22).

---

## Deploy to GitHub Pages (free hosting)

1. Create a new repository on GitHub and push this folder to the `main` branch:

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```

2. In the repo on GitHub: **Settings → Pages → Build and deployment → Source → "GitHub Actions"**.

3. That's it. The included workflow (`.github/workflows/deploy.yml`) builds and publishes on every push to `main`. It automatically sets the correct base path from your repo name — no editing needed.

Your app will be live at `https://<your-username>.github.io/<repo-name>/`.

---

## Install on your iPhone (as an app)

1. Open the GitHub Pages URL in **Safari** on your iPhone.
2. Tap the **Share** button → **Add to Home Screen**.
3. Open it from the home screen — it runs full-screen like a native app and works offline.

(On Android: open in Chrome → menu → **Install app** / **Add to Home screen**.)

---

## Project structure

```
src/
  storage.js              data layer (localStorage) — all reads/writes
  helpers.js              time formatting
  App.jsx                 shell, header, points, bottom nav
  components/
    Home.jsx              at-a-glance dashboard
    Chores.jsx            add / complete / undo chores
    Rewards.jsx           redeem / postpone / restore rewards
    Punishments.jsx       apply / clear punishments
public/                   icons + favicon
.github/workflows/        auto-deploy to GitHub Pages
```

The UI never touches storage directly — it calls functions in `storage.js`, which return the new state. This keeps it easy to later swap localStorage for IndexedDB or add JSON export/import.
