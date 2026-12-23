# MFE Shell (Host Application)

Dynamic host application (Angular 20.3.25) built with `@angular-architects/native-federation`. Owns the root layout, navigation, authentication funnel, single `HttpClient` pipeline, and runtime orchestration for federated microfrontends (`remote-quotes`, `remote-admin`).

## Architectural Responsibilities

* **Star Topology Host:** Orchestrates `shell <-> remote` communication via `@mfe/contracts` (`AUTH_SESSION` and `MFE_EVENT_BUS`). Remotes never communicate directly with each other.
* **Single HTTP & Auth Owner:** Owns the sole `HttpClient` instance, global HTTP error/refresh interceptors, `HttpOnly` refresh cookie lifecycle (`withCredentials: true`), and single-flight `exhaustMap` token refresh deduplication.
* **Route Protection:** Enforces `canMatch` authentication and role guards before downloading remote bundles.
* **Global UI Feedback:** Subscribes to `MFE_EVENT_BUS` (`SHOW_SNACK`) to render centralized `MatSnackBar` notifications without overlay collisions.

## Ports & Routing Topology

| Environment | URL / Path | Target |
| :--- | :--- | :--- |
| **Local Dev (Host)** | `http://localhost:4200` | `MFE-Shell` |
| **Local Dev (Quotes Remote)** | `http://localhost:4211` | `remote-quotes` (`/quotes`) |
| **Local Dev (Admin Remote)** | `http://localhost:4212` | `remote-admin` (`/admin`) |
| **Production Single-Origin** | `http://localhost:5001/` | `MFE-Shell` (SPA fallback to `index.html`) |
| **Production Remotes** | `/remotes/quotes/`, `/remotes/admin/` | Static remote bundles (no SPA fallback) |


## Setup & Development

1. **Install dependencies** (ensure `@mfe/contracts` tarball version matches all remotes):

```bash
npm install
```

2. **Start the host dev server** on port `4200`:

```bash
npm start
```

3. **Run alongside remotes** (`MFE-RTQ` on `:4211`) and verify `public/federation.manifest.json` points to the active remote endpoints.

## Native Federation Rules

* **Singleton Dependencies:** `@angular/*`, `rxjs`, and `@mfe/contracts` are configured with `singleton: true` and `strictVersion: true` in `federation.config.js`.
* **Contract Updates:** Whenever `@mfe/contracts` is rebuilt and packed, stop `ng serve` and install the exact same `.tgz` version across `MFE-Shell` and all remotes.
* **No Duplicate `HttpClient`:** Remotes must never call `provideHttpClient()`; all HTTP traffic flows through `MFE-Shell`'s interceptor chain.
