# FindIt

A self-hosted inventory for the things in your home. Record what you own and where it is, stick a QR label on each box, and scan it to see what's inside.

## Features

- Add items with a name, description and photo
- Organise items by location and sub-location, and put items inside other items
- Search items by name or description
- Print QR code labels, and scan them with your phone to open the item
- Separate layouts for desktop and mobile
- User accounts

## How it works

| Part | Built with | Default port |
| --- | --- | --- |
| `frontend/` | Next.js 14, React 18 | 3600 |
| `backend/` | PocketBase 0.22.18 (SQLite) | 3601 |

The browser talks to both parts directly, so both ports must be reachable from your phone or laptop.

## Run with Docker Compose

You need Docker with the Compose plugin (`docker compose version` should work).

### 1. Get the code

```bash
git clone https://github.com/Littled2/FindIt.git findit
cd findit
```

### 2. Set the backend address

```bash
cp .env.example .env
nano .env
```

Set `POCKETBASE_URL` to the server's address as your phone or laptop sees it, for example `http://192.168.1.50:3601`. Don't use `localhost` or `backend`.

### 3. Add the database

**Restoring a backup:** copy the old `pb_data` folder in before the first start. `data.db` must end up at `backend/pb_data/data.db`.

```bash
cp -r /path/to/backup/pb_data backend/
```

If the backup also has a `pb_migrations` folder, copy that into `backend/` too.

**Starting fresh:** this needs the schema in `backend/pb_migrations`. If that folder is missing or empty, the app will load but can't save anything. See [Database schema](#database-schema).

### 4. Start it

```bash
docker compose up -d --build
docker compose ps
```

- App: `http://YOUR_SERVER_IP:3600`
- PocketBase admin: `http://YOUR_SERVER_IP:3601/_/`

On a fresh install, open the admin page straight away and create the admin account, because the first visitor gets to claim it.

The containers restart by themselves after a reboot.

## Everyday commands

```bash
docker compose logs -f             # follow the logs
docker compose restart             # restart
docker compose down                # stop (your data is kept)
git pull && docker compose up -d --build   # update
```

After changing `POCKETBASE_URL`, run `docker compose up -d --build`. The address is built into the frontend, so a restart isn't enough.

## Settings

These go in `.env`:

| Variable | Default | Purpose |
| --- | --- | --- |
| `POCKETBASE_URL` | none, required | Backend address used by the browser |
| `FRONTEND_PORT` | `3600` | Port for the app |
| `BACKEND_PORT` | `3601` | Port for PocketBase. Update `POCKETBASE_URL` to match |
| `PB_VERSION` | `0.22.18` | Stay on 0.22.x. Version 0.23 changed the API used in `pb_hooks` |

## HTTPS, needed for the camera

Browsers only allow camera access over HTTPS (or on `localhost`), so **scanning labels and taking photos won't work over plain `http://`**.

With [Caddy](https://caddyserver.com) on the same server, give each part its own name:

```caddyfile
findit.example.com {
    reverse_proxy localhost:3600
}

findit-api.example.com {
    reverse_proxy localhost:3601
}
```

Then set `POCKETBASE_URL=https://findit-api.example.com` and run `docker compose up -d --build`. Both must use HTTPS, or the browser will block the requests.

For names that only exist on your home network, add `tls internal` to each block and install Caddy's root certificate on your devices.

## Database schema

The schema lives in `backend/pb_migrations` and is applied automatically on start. To export it from a running, working install:

```bash
docker compose exec backend ./pocketbase migrate collections
git add backend/pb_migrations
git commit -m "Add database schema"
```

This exports the collections and their access rules, not your data. Later changes made in the admin page are written there automatically, so commit those too.

## Backups

Everything you've added, photos included, is in `backend/pb_data`:

```bash
docker compose stop backend
sudo tar -czf findit-backup-$(date +%F).tar.gz -C backend pb_data
docker compose start backend
```

`pb_data` holds account details, so never commit it. It's already in `.gitignore`.

## Local development

You need Node.js 18.17 or later, and [PocketBase 0.22.18](https://github.com/pocketbase/pocketbase/releases/tag/v0.22.18) unzipped into `backend/`.

```bash
# Terminal 1
cd backend
./pocketbase serve

# Terminal 2
cd frontend
npm ci
npm run dev
```

Open `http://localhost:3000`. The frontend uses `http://127.0.0.1:8090` unless `NEXT_PUBLIC_POCKETBASE_URL` is set.

## Troubleshooting

| Problem | Likely cause |
| --- | --- |
| Login or loading fails | `POCKETBASE_URL` is wrong. Fix it and rebuild |
| Login works but there are no items, or saving fails | `pb_data` is in the wrong place, or the schema is missing |
| Camera doesn't open | The page isn't on HTTPS |
| "Port is already allocated" | Change `FRONTEND_PORT` or `BACKEND_PORT` |
