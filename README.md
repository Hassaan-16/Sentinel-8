# Sentinel-8

Decentralized 8-character HMAC-SHA256 one-time code generator service for offline verification.

## Features

- **8-Character HMAC Codes**: Deterministically derived via `HMAC-SHA256(SHARED_SECRET, uint64_be(counter))` mapped to 8 characters from `A-Z`, `a-z`, `0-9`, and `!@#$%^&*` (70-character alphabet).
- **Strict One-Time Use**: Monotonically increasing counter + persistent ledger (`data/state.json`) ensures a generated code can never be issued twice.
- **Offline Verification**: The receiving system does not need to talk to Sentinel-8—only share the hardcoded secret key in `src/hmac8.js` and scan a look-ahead counter window (see the in-app **Offline Verifier Spec** modal for copy-paste Node.js and Python snippets).
- **Authentication UI**: Includes a Login screen and Log Out flow (currently mock auth: clicking **Log In** signs in immediately).

## Quick Start

```bash
npm install
npm test
npm start
```

Open `http://localhost:3000`.

## Deploy Live on the Web

- **Render**: Push to GitHub and connect the repo on [Render](https://render.com) — `render.yaml` is pre-configured. (For persistent code history across deploys, attach a Render Persistent Disk and set `DATA_FILE=/var/data/state.json`.)
- **Railway / Fly.io / Docker**: Build and deploy using the included `Dockerfile` (`PORT` defaults to `3000`).
