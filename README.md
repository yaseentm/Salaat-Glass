# Salaat Glass

A Windows desktop prayer companion with a Liquid Glass-inspired interface, built with Electron.

## Features
- Translucent glass panels, soft highlights and ambient backgrounds.
- Daily prayer schedule from the AlAdhan API.
- Live countdown to the next prayer.
- City, country and calculation-method preferences.
- Daily Qur'an reflection and a simple dhikr counter.
- Windows installer build using electron-builder.

## Requirements
- Node.js 20 or newer
- npm
- Internet connection for prayer-time retrieval

## Run locally
```bash
npm install
npm start
```

## Build Windows installer
```bash
npm run dist
```
The installer is generated in the `release/` folder.

## Prayer time accuracy
Prayer times are retrieved from AlAdhan by city and country. The default location is Gaziantep, Türkiye, and the default calculation method is Diyanet (method 13). Confirm the selected method and displayed times with your local mosque or official religious authority.

## Notes
Qibla direction, full adhkar library, notifications and Hijri calendar browsing are planned for later releases.
