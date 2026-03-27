# Deployment Status - March 27, 2026
- **Status:** iiskills-main (Port 3000) and aienter-in (ID 1) are the priority.
- **Manual Fix applied:** We are using custom `server.js` files in `apps/*/` because the build wasn't generating them.
- **Critical Link:** `apps/main/node_modules` must stay symlinked to `../../node_modules`.
- **Constraint:** NEVER `pm2 delete all`. It kills the live revenue site (aienter.in).
