# Frontend (Next.js) - UltraLite Shorts

This folder contains the Next.js frontend. It was moved from the root to keep a clear separation between frontend and backend for the prototype.

Quick start:

- Install dependencies: pnpm install
- Run dev: pnpm dev

Features added:
- Offline-first: thumbnails cached via service worker, feed cached in localStorage
- Data saver toggle
- Adaptive feed loader using /api/network-profile

Environment variables (optional):
- NEXT_PUBLIC_API_BASE_URL - base URL for backend API if running separately

