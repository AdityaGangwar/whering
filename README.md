# Whering

**Anonymous Outfit Checks, Occasion Rankings & Privacy-First Style Advice**

[![Live Website](https://img.shields.io/badge/Live_Website-GitHub_Pages-D56741?style=for-the-badge)](https://adityagangwar.github.io/whering/)
[![Download Android APK](https://img.shields.io/badge/Download-Android_APK_(4.7_MB)-E99C5B?style=for-the-badge&logo=android&logoColor=white)](https://github.com/AdityaGangwar/whering/raw/main/releases/whering-android.apk)
[![React 19](https://img.shields.io/badge/React-19-1E1612?style=for-the-badge&logo=react)](https://react.dev/)
[![Capacitor Android](https://img.shields.io/badge/Capacitor-Android-1E1612?style=for-the-badge&logo=capacitor)](https://capacitorjs.com/)

Whering is a mobile-first, 100% anonymous outfit feedback and ranking community built for honest style checks without real names or face exposure. Open the website directly on Windows, macOS, or mobile to install the PWA or download the Android APK straight from the app.

---

## Download & Live Website

- **Download Android App (.apk):** [Direct Download `whering-android.apk`](https://github.com/AdityaGangwar/whering/raw/main/releases/whering-android.apk) (or see [`releases/whering-android.apk`](releases/whering-android.apk))
- **Visit Website:** [https://adityagangwar.github.io/whering/](https://adityagangwar.github.io/whering/)
- **In-Browser APK Download:** When opening Whering on Windows or Desktop, click **Download Android APK** in the left sidebar (or **Get APK** in mobile web view) to download the installer directly from the website.

---

## Preview

### Desktop Social Feed & Live Occasion Rankings
![Whering Desktop Feed and Top Ranked Sidebar](docs/screenshots/desktop-feed.png)

### Mobile Web (PWA) & Native Android App
| Mobile Browser PWA | Native Android App | Host Moderation & Reviews |
| :---: | :---: | :---: |
| ![Whering Mobile Web Preview](docs/screenshots/mobile-web.png) | ![Whering Android App Preview](docs/screenshots/android-app.png) | ![Whering Ratings and Moderation](docs/screenshots/host-moderation.png) |

---

## Core Features

- **100% Anonymous Profiles & Avatar Builder:** Pick a `u/` handle, design a custom vector avatar, toggle Direct Messages, and match with **Fit Twins** by height/build.
- **No-Filter Camera & Mandatory Privacy Editor:** Snap with the WebRTC camera or upload from gallery, trigger witty "No-Filter" roasts, apply **1-Tap Auto-Hide Face**, blur/stickers, mirror flip, 4:5 crop, and automatic color swatch extraction.
- **Currently Exploring & Exclusion Filters:** Set rules like `No baggy fits`, `No green color`, or muted keywords to dynamically filter the feed.
- **Need Suggestions & A/B Outfit Polls:** Post side-by-side Option A vs. B vs. C polls, trigger **30-min Emergency Fit Checks**, switch between *Gentle Advice* and *Strict Critique*, and share *Before / After* updates.
- **Dynamic Top 20 Leaderboards & Style Cred:** Switch across `Today`, `This Week`, and `All Time` occasion leaderboards (`College`, `Office`, `Couple/Date`, `Casual`, `Party`, `Streetwear`) with downvote-brigade protection and Style Cred badges.
- **Warm Cream & Dark Themes:** Persistent light Warm Cream and Dark Base themes tuned for WCAG AA contrast.

---

## Run Locally

```bash
npm install
npm run dev
```

Build production web bundle (`dist/`):

```bash
npm run build
npm run preview
```

Build / sync Android project (`android/`):

```bash
npm run cap:sync
npm run android:open
```

## Deploy

This repository includes [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) to automatically build and deploy `dist/` (including `/downloads/whering-android.apk`) to GitHub Pages whenever commits land on `main`, and can also be imported directly into **Vercel**, **Netlify**, or **Cloudflare Pages** (`Build command: npm run build`, `Output directory: dist`).
