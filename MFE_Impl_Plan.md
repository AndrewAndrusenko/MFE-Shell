# MFE Migration — Architectural Context & Next Steps

We are migrating two existing **Angular 20.3.25** Standalone applications into a **Native Federation** (`@angular-architects/native-federation`) microfrontend architecture. Initial setup, `angular.json`, `federation.config.js`, and package alignment are already completed.

## 1. System Topology & Repositories
* **`MFE-Shell` (Dynamic Host — local port `4200`):**
  * Owns the root layout, navigation, and public auth funnel (`/login`, `/signup`, `/verify-email`, `/reset-password`).
  * Owns the single `HttpClient` pipeline, in-memory `accessToken`, `HttpOnly` refresh cookie (`withCredentials: true` only on `authApi`), and `exhaustMap` refresh deduplication.
  * Currently still hosts the Admin UI (user editing & refresh token revocation) until extracted in Phase 4.
* **`MFE-RTQ` (`remote-quotes` — Remote, local port `4211`):**
  * Exposes `./routes` (`app.routes.ts`) loaded lazily by `MFE-Shell` under `/quotes` via `loadRemoteModule('remote-quotes', './routes')`.
  * Streams real-time quotes every `50ms` via `rxjs/webSocket` from a separate `quotesApi` backend (which shares JWT verification with `authApi`).
  * Uses `ngx-indexed-db` and `ConfigService` (must be initialized at the route level via `providers` / `provideEnvironmentInitializer`, since `appConfig` is bypassed when loaded as a remote).
* **Production Target:**
  * Single Node.js static server on port `5001` (exposed via dev-tunnel) serving `MFE-Shell` at `/` (with SPA fallback to `index.html`) and remotes under `/remotes/quotes/` via relative URLs in `public/federation.manifest.json`.

## 2. Core Architectural Rules
* **Star Topology Only:** Communication is strictly `shell <-> remote` via a thin singleton `AUTH_SESSION` contract (`user`, `accessToken` signals, `refreshOnce(): Observable<string>`, `clearSession()`). Zero direct coupling between remotes.
* **Single HTTP & Auth Owner:** Remotes must **not** call `provideHttpClient()` or implement their own `401` refresh loops.
**Not done** - * **WebSocket Auth Lifecycle:** `quotesApi` never calls `authApi` directly; it stores JWT `exp` per connection and closes with code `4401` (or signals `auth_expiring`) when expired. `MFE-RTQ` handles `4401` by calling `auth.refreshOnce()` and either reconnecting or calling `auth.clearSession('revoked')`.

## 3. Remaining Migration Roadmap
**Done** - 1. **Route-Level Initialization in `MFE-RTQ`:** Move `ConfigService.loadConfigFile()` and `provideIndexedDb(IndexDBConfig)` from `appConfig` into `RTQRoutes` (`provideEnvironmentInitializer` + route `providers`) without overriding root `HttpClient` or `Router`.
2. **Shared Singleton `AUTH_SESSION` Contract:** Implement `AUTH_SESSION` in `MFE-Shell`, expose it as a singleton across federation boundaries, and wire `canMatch` auth/role guards on `/quotes` and `/admin`.
3. **WebSocket Re-Auth & Revocation Handling:** Implement `exp` tracking on `quotesApi` (`4401` on expiry) and connect `MFE-RTQ`'s `rxjs/webSocket` reconnect pipeline to `auth.refreshOnce()` + `clearSession('revoked')`.
4. **Extract `remote-admin` & Node.js Production Setup:** Split Admin CRUD/token revocation into a second remote (`remote-admin`) and configure single-origin static serving + SPA fallback on Node.js (`5001`).

---
**Let's start with Step 1:** Adapting `MFE-RTQ`'s `RTQRoutes` and `appConfig` providers so `/quotes` initializes cleanly inside `MFE-Shell`.