# MovieApp

A small movie browsing app I built with Angular. It lists movies that are
playing now, lets you search and filter them, and keeps a wishlist for the
movies you want to watch later.

Movie data comes from [TMDB](https://www.themoviedb.org/). Accounts and
wishlists are stored in Firebase.

## What it does

- Browse now-playing movies with pagination
- Search by title
- Filter by genre and minimum rating, sort by popularity, rating or release date
- Movie details page with overview, rating, trailer (YouTube) and recommendations
- Register / login with email verification and password reset (Firebase Auth)
- Wishlist saved per user in Firebase Realtime Database, with a local copy so
  it still shows up quickly
- Full English/Arabic interface with proper RTL, localized dates and numbers,
  and TMDB titles and overviews in the selected language
- Designed light and dark themes that follow the system on first visit and
  remember the user's choice

## Tech

- Angular 20 (standalone components, lazy-loaded routes)
- Custom design system in CSS (tokens, logical properties for RTL), inline SVG icons
- RxJS
- TMDB API
- Firebase Auth + Realtime Database

## Running it locally

You need Node.js and two free accounts: TMDB (for an API key) and Firebase.

```bash
npm install
```

Then create your environment file from the example and fill in your own keys:

```bash
cp src/environments/environment.example.ts src/environments/environment.ts
```

`environment.ts` is git-ignored, so your keys stay on your machine. In
Firebase, enable **Email/Password** sign-in under Authentication and create a
Realtime Database. The app reads and writes under `users/<uid>/`, so your
database rules should only let a signed-in user access their own node.

```bash
npm start
```

Open http://localhost:4200/ — the app reloads when you change a file.

## Scripts

| Command | What it does |
| --- | --- |
| `npm start` | Dev server on http://localhost:4200/ |
| `npm run build` | Production build into `dist/` |
| `npm test` | Unit tests (Karma + Jasmine) |
| `npm run test:ci` | Same tests, single headless run |

## Project structure

```text
src/app/
  components/   home, details, wishlist, login, register, settings, header, footer...
  guards/       auth guard for the wishlist and settings pages
  models/       TMDB response types
  shared/       API, movie state, Firebase, wishlist, theme, language, alerts
```

## Notes

- This product uses the TMDB API but is not endorsed or certified by TMDB.
- The Firebase web config and TMDB key are client-side keys; keep the real
  `environment.ts` out of git anyway, and protect the database with rules.
