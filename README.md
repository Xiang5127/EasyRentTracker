# Accommodation Tracker

A personal React Native (Expo) app for tracking room rentals while house-hunting: save rooms with full details, score and rank them, and plan an optimized physical-viewing route on a map.

## Features

- **CRUD rooms** with rich details: type, location, contact (WhatsApp/FB/phone), room/unit details, fees, parking, tenants & toilet-sharing, viewing status, appointment, and a manual `0-100` score.
- **Home** — top-3 rooms by score in a grid, plus an "Others" tile and a "Start Physical Viewing" button.
- **Leaderboard** (`Saved Rooms`) — filter (type, status, aircond, parking, search) and sort (score, rent, travel time, newest).
- **Details** — all saved fields with quick actions (Call, WhatsApp, Facebook) and Edit.
- **Address search** via OpenStreetMap **Nominatim** (runs only when you press *Search*; selected coordinates are cached to the DB).
- **Auto travel distance/time** to your workplace via **OSRM** (cached in SQLite; recalculated only when the room or workplace coordinates change; falls back to the cached value when offline).
- **Physical Viewing** — multi-select rooms, choose start/end, and get an OSRM-optimized route drawn on a Leaflet/OpenStreetMap map.
- **Offline-friendly** — all saved rooms and their cached travel data work without a connection.

## Tech stack

- Expo SDK 56 + React Native + TypeScript, `expo-router` (file-based routing)
- `expo-sqlite` (local on-device database; see `src/db/`)
- `react-native-webview` + Leaflet (map rendering, no API key)
- OpenStreetMap Nominatim (geocoding) + OSRM (routing) — all keyless

## Get started

```bash
npm install
npx expo start
```

Then open in **Expo Go** (scan the QR) or an Android/iOS emulator. Everything used here runs in Expo Go — no custom dev build required.

### First-time setup in the app

1. Open **Workplace** (Settings) and search/set your workplace location — this is the destination for travel times.
2. Add rooms via **Add Room**; use **Address search** to set coordinates.
3. Travel distance/time is computed automatically on the room's details screen.

## Project structure

```
src/
  app/                 # expo-router screens
    index.tsx          # Home (top-3 grid)
    rooms.tsx          # Leaderboard (filter/sort)
    viewing.tsx        # Physical viewing map + route
    settings.tsx       # Workplace location
    room/[id].tsx      # Details
    room/new.tsx       # Add
    room/edit/[id].tsx # Edit
  components/           # RoomForm, LocationPicker, MapView, RoomListItem, form/Fields
  db/                  # schema (migrations), rooms (CRUD), settings, types
  services/            # geocode (Nominatim), routing (OSRM), http
  lib/                 # travel (cache logic), format, contact
  config.ts            # service base URLs + DB name
```

## Important: public service usage

This app uses the **public** Nominatim and OSRM demo servers, which are intended for **light, personal usage only** and are rate-limited:

- **Nominatim** geocoding runs only when you tap *Search* (no as-you-type autocomplete), per its usage policy.
- **OSRM** travel/route calls are cached and only re-run when coordinates change.

If you use this app heavily (or share it), please **self-host** Nominatim/OSRM or switch to a paid provider, and update the URLs in `src/config.ts`. Heavy automated use of the public endpoints can get you rate-limited or blocked.

## Notes

- Local data lives in an on-device SQLite database; there is no cloud sync or backup.
- The map and travel/route features require an internet connection; saved room data is available offline.
