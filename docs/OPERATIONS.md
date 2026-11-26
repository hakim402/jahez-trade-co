# Jahez website production operations

Run application commands as the Jahez company user. Production checkout is `~/apps/jahez-trade-co`, PM2 process `jahez-trade-co`, port 3001 behind the private proxy. Shared public Nginx and TLS belong to the administrator. Private Nginx is managed with `systemctl --user reload company-nginx` after its configuration test.

## Boot startup

`ecosystem.config.js` uses the actual checkout directory and starts Next.js on the established port 3001. The former Mewan path/process and placeholder PM2 deploy section are obsolete. `company-pm2.service` reads this committed configuration on every start rather than relying solely on a saved PM2 dump. It waits for the private PostgreSQL service, which waits for rootless Docker and database health. Transient service startup failures are retried.

After reviewing these files on the existing VPS, install them as Jahez:

```sh
mkdir -p ~/.config/systemd/user
install -m 600 deploy/systemd/company-pm2.service ~/.config/systemd/user/
install -m 600 deploy/systemd/company-databases.service ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user enable docker company-databases company-pm2 company-nginx
systemctl --user restart company-pm2
pm2 save
```

The database unit expects the existing private `~/services/databases/compose.json` and protected environment file. Do not invent a new empty database when recovering startup. Install rootless Docker and Nginx separately on a new host.

Administrator prerequisites are `loginctl enable-linger jahez`, enabled company firewall/bind guards, and an effective `TimeoutStopSec=180` drop-in for `user@1002.service`. Ubuntu's installed five-second override otherwise kills the user manager before the containers' graceful shutdown completes. Install `deploy/systemd/user-manager.conf` as `/etc/systemd/system/user@1002.service.d/zz-company-shutdown.conf` through the administrator, then run `sudo systemctl daemon-reload`. This drop-in also retries a transient cgroup creation failure after five seconds. Keep company networking guards ordered before the user manager. Never grant the company sudo or the root Docker socket.

## Update the application

Record the current commit/image/build, inspect local changes and back up the private PostgreSQL database plus matching uploads. Preserve `.env`, `public/uploads` and the database endpoint. Fetch/review source and resolve local changes deliberately. Install dependencies from the chosen lockfile, review any Prisma migrations, then run `npm run build`. A build generates the Prisma client; schema changes require a reviewed migration procedure.

```sh
pm2 reload ecosystem.config.js --env production
pm2 save
pm2 list
systemctl --user status company-pm2 company-databases --no-pager
```

Do not use blanket Git reset/clean or include customer uploads, environment files or PM2 dumps in commits. PM2 is controlled by the existing company user service; do not install a second root PM2 startup service.

## Verify and recover

Check `http://127.0.0.1:3001` with the `Host: jahez.online` header, public HTTPS, sign-in, database operations and uploaded assets. Inspect bounded PM2 logs privately. After startup, inspect the actual process as well as service state.

For a startup-only regression, restore the saved service/config files, reload the user manager and restart company-pm2. App-code rollback additionally requires schema compatibility and a matching release/data backup. Never delete database volumes to fix startup. A user-manager restart briefly interrupts all Jahez services and can be tested by the administrator without rebooting other companies. A full VPS boot remains a separate acceptance check.
