# Publish LabTrack (everything working)

One public URL serves the React app and the API. Database runs on Render’s free Postgres.

## Steps

### 1. Push to GitHub

If the project is not on GitHub yet, create a repo and push this folder.

### 2. Deploy on Render (free tier)

1. Go to [render.com](https://render.com) and sign up (GitHub login is fine).
2. **New** → **Blueprint**.
3. Connect the `labtrack` repository.
4. Render reads `render.yaml` and creates:
   - **labtrack** — web service (Node)
   - **labtrack-db** — PostgreSQL
5. Click **Apply**. Wait for the first deploy (about 5–10 minutes).

When it finishes, open the URL Render shows (e.g. `https://labtrack-xxxx.onrender.com`).

`CLIENT_URL` is set automatically via Render’s `RENDER_EXTERNAL_URL` — no extra config.

### 3. Seed demo data (first time only)

In Render: **labtrack** service → **Shell** → run:

```bash
cd server && npm run seed
```

Default logins are in `server/prisma/seed.js` (e.g. admin account if defined there).

### 4. Use the site

- Open your `https://….onrender.com` link.
- Log in, manage assets, scan QR codes (camera needs HTTPS — Render provides that).

---

## Local production test (optional)

```bash
# Terminal 1 — Postgres running, server/.env filled in
cd server
npx prisma migrate dev
npm run seed

# From repo root
npm run build
cd server
set NODE_ENV=production
npm start
```

Open `http://localhost:4000` (API + UI on one port).

---

## If something fails

| Problem | Fix |
|--------|-----|
| Build fails | Check Render build logs; Node 18+ required |
| 502 / app won’t start | **Logs** tab: often `DATABASE_URL` missing or migrate error |
| Login works locally but not online | Redeploy after DB is linked; run seed in Shell |
| QR camera won’t start | Use `https://` URL, allow camera in the browser |
| Free tier sleeps | First visit after ~15 min idle may take ~30s to wake |

---

## Cost

Render free web + free Postgres is enough for demos and school projects. Upgrade if you need always-on uptime or more storage.
