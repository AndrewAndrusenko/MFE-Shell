# MFE Shell (Host Application)

Host application for a microfrontend architecture built with **Angular 20** (Standalone Components) and **Native Federation** (`@angular-architects/native-federation`).

## Overview

This application serves as the main entry point and orchestrator for the platform. It owns the core layout, top-level routing, authentication flows, and session lifecycle, while dynamically loading remote feature modules at runtime.

### Responsibilities
* **Authentication & Session Management:** Handles user login, sign-up, email verification, password reset, and centralized JWT lifecycle (`HttpOnly` refresh cookies + in-memory access tokens).
* **Dynamic Remote Loading:** Resolves and mounts independent remote microfrontends at runtime via `federation.manifest.json`.
* **Shared Dependencies:** Provides singleton instances of core Angular packages, RxJS, and authentication contracts across all loaded remotes.

## Architecture

| Route | Owner | Description |
| :--- | :--- | :--- |
| `/login`, `/signup`, `/verify-email`, `/reset-password` | `mfe-shell` (Host) | Public authentication and account recovery flows |
| `/quotes` | `remote-quotes` (Remote) | Real-time market quotes stream (WebSocket) |
| `/admin` | `remote-admin` (Remote) | User management and refresh token revocation |

## Tech Stack
* **Framework:** Angular 20.3.19 (Standalone APIs, esbuild `application` builder)
* **Microfrontends:** `@angular-architects/native-federation` (Dynamic Host)
* **State & Reactivity:** Angular Signals & RxJS

## Local Development

### Prerequisites
* Node.js (v20+ recommended)
* Running instances of the remote applications (e.g., `mfe-quotes` on port `4201`)

### Setup & Run
1. Install dependencies:
   ```bash
   npm install
   ```
2. Ensure `public/federation.manifest.json` points to your local remote endpoints:
   ```json
   {
     "remote-quotes": "http://localhost:4201/remoteEntry.json"
   }
   ```
3. Start the shell dev server:
   ```bash
   npm start
   ```
   The application will be available at `http://localhost:4200`.

## Production Deployment

In production, the shell and all remote bundles are built into static assets (`ng build`) and served from a single origin via Node.js:
* `/` — `mfe-shell` static build (with SPA fallback to `index.html`)
* `/remotes/quotes/` — `mfe-quotes` static build
* `/remotes/admin/` — `mfe-admin` static build

For production builds, update `federation.manifest.json` to use relative paths (e.g., `"/remotes/quotes/remoteEntry.json"`).
