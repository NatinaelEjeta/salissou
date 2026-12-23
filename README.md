# Salissou website

Needs Node.js 18 or newer. No `npm install`.

## Run on Windows (PowerShell)
    $env:ADMIN_PASSWORD="choose-a-long-password"
    node server.js

Website: http://localhost:3000   Admin: http://localhost:3000/admin

## Put it online
- Use a host that runs Node and keeps files between restarts (a VPS, or a service with a persistent disk).
  Static hosting and Vercel will not keep his edits.
- Set ADMIN_PASSWORD on the host and serve the site over HTTPS.
- Behind a proxy, all visitors can share one address, so 5 wrong passwords lock login for 15 minutes for everyone.

## His content
- `data/content.json` (created on first run) and `uploads/` hold everything he edits.
  Back them up, and do not overwrite them when you update the code.
- `data/content.backup.json` is the version before the last save.
