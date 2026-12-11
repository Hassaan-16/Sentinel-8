# Sentinel-8

8-character HMAC-SHA256 one-time code generator service for offline verification.

## Features

- **8-Character HMAC Codes**: Deterministically derived via `HMAC-SHA256(SHARED_SECRET, uint64_be(counter))` mapped to 8 characters from `A-Z`, `a-z`, `0-9`, and `!@#$%^&*` (70-character alphabet).
- **Strict One-Time Use + Reset**: Monotonically increasing counter and persistent ledger (`data/state.json`) ensure no code is issued twice, with a **Clear & Reset** button to wipe history and reset the counter to `#1`.
- **Offline Verification**: The receiving system does not talk to Sentinel-8—copy the hardcoded shared secret from [`src/hmac8.js`](src/hmac8.js) and use the Node.js or Python verifier snippet from the in-app **Offline Verifier Spec** modal.
- **Interactive 3D UI**:
  - **Login Page**: Cursor-tracking 3D hooded archer Sentinel statue that looks to the left while typing your password (mock auth—clicking **Log In** signs in immediately).
  - **Dashboard**: Draggable/zoomable real-world 3D **Global node Mesh** whose interior and city lights progressively turn on as codes are generated (up to 250 white dots) with pulse waves on every generation.

## Quick Start (Windows)

Double-click **`start.bat`** (or run `start.bat` from Command Prompt). It installs dependencies if needed, opens `http://localhost:3000`, and starts the server.

## Manual Start & Tests

```bash
npm install
npm test
npm start
```

Open `http://localhost:3000`.

## Deploy Live on the Web

- **Vercel**: Pre-configured via `vercel.json` and `src/server.js`. Push to GitHub and import into [Vercel](https://vercel.com/new), or run `npx vercel --prod`. *(Note: Vercel serverless `/tmp` storage is ephemeral across cold starts; connect a database/KV store if you need permanent counter persistence on Vercel.)*
- **Render**: Push to GitHub and connect the repo on [Render](https://render.com) — `render.yaml` is pre-configured. Attach a Persistent Disk and set `DATA_FILE=/var/data/state.json` for permanent persistence.
- **Railway / Fly.io / Docker**: Build and deploy using the included `Dockerfile` (`PORT` defaults to `3000`).
