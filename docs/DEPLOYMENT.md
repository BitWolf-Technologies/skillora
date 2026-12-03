# Deployment

For the current Render-hosted web, API and Flutter Web configuration, use [LIVE_DEPLOYMENT.md](LIVE_DEPLOYMENT.md). The sections below also document the alternative Vercel and static-hosting options.

## MongoDB Atlas

Create a dedicated Skillora demonstration database and least-privilege database user. Use an Atlas deployment that supports multi-document transactions. Restrict network access to backend egress addresses or an approved private connection. Put the URI only in Render's MONGODB_URI secret. Never place it in Vercel public variables, Flutter defines or browser code.

Run npm run db:migrate against Atlas before serving requests. Migration 001 creates the version record and required indexes idempotently. Do not seed one shared public account: the demo API provisions an isolated dataset for each visitor. Optional npm run db:seed creates a reference workspace.

## Express on Render

The root render.yaml defines one Node web service. It deliberately creates no SQL database, Redis or background worker. Import the GitHub repository as a Blueprint and review the service before provisioning. The schema is based on the [Render Blueprint reference](https://render.com/docs/blueprint-spec).

- Build: npm ci --include=dev && npm run build -w @skillora/api
- Pre-deploy: npm run db:migrate
- Start: npm run start -w @skillora/api
- Readiness: /api/health
- NODE_ENV=production; COOKIE_SECURE=true; NODE_VERSION=24.
- MONGOMS_DISABLE_POSTINSTALL=1 avoids downloading the local test server in a hosted build.
- Set MONGODB_URI and WEB_ORIGIN. WEB_ORIGIN is an exact comma-separated allowlist of web and Flutter demo origins, without trailing slashes.
- DEMO_PASSWORD is generated as a secret. Keep the role picker for frictionless public access. Password login uses that configured secret, not the local README value.

The server binds the platform PORT and handles SIGTERM/SIGINT. Select appropriate service compute in your account; no cost or plan availability is assumed here. Configure daily npm run db:cleanup using your operations scheduler. Keep cleanup on the same dedicated demo database. The [environment configuration reference](https://render.com/docs/configure-environment-variables) explains when saved variables become active.

An API Dockerfile is also provided, built from repository root: docker build -f apps/api/Dockerfile -t skillora-api . Run migrations separately before starting that image. Inject environment values at runtime. The image uses a non-root user.

## Next.js on Vercel

Import the GitHub monorepo as a Next.js project with root directory apps/web. Enable installation of files outside the root directory so the root npm workspace lockfile is available. Use npm ci from the repository workspace and the standard Next.js build. Set API_URL to the HTTPS Render API origin **without /api** before building. No database secrets belong in Vercel.

The application rewrites same-origin /api/* to the backend. This keeps browser cookies on the web origin. Set the final Vercel/custom origin in Render WEB_ORIGIN and deploy the API configuration. Changing API_URL requires a web rebuild. Follow the [Vercel monorepo documentation](https://vercel.com/docs/monorepos) for project root and workspace installation settings.

Deploy only after the GitHub Actions quality gates pass. Render auto-deploy is configured to require passing checks; Vercel Git integration can handle preview and production deployments. Use separate Atlas databases and explicit origin allowlists for staging/previews. Do not allow arbitrary preview-domain wildcards.

## Flutter Web static hosting

Build on CI or a workstation:

    cd apps/mobile
    flutter pub get
    flutter build web --release --no-web-resources-cdn --dart-define=API_BASE_URL=/api --dart-define=WEB_URL=https://learn.example.com

Host build/web using a static host that proxies /api/* to the Render API, with the proxy evaluated before the SPA fallback to index.html. Copy apps/web/public/media and resources into the static site's root, or set WEB_URL to the Next.js origin hosting those assets. Serve HTML/bootstrap without stale caching. The local npm run demo:mobile server demonstrates the proxy and fallback behavior.

For a direct API URL instead of a same-origin proxy, build API_BASE_URL as the HTTPS Render origin plus /api and allow the static site's exact origin in WEB_ORIGIN. Browsers can block third-party cookies; same-origin proxying is the recommended persistent browser-session deployment. Native devices authenticate with bearer tokens and do not depend on third-party cookies.

## Release verification

1. Check backend readiness and successful migration without logging secrets.
2. Start a student demo through the real public origin, enrol, complete a lesson and submit a quiz.
3. Reload and confirm persistence, then switch to Instructor and view the same activity.
4. Check an unrelated visitor cannot fetch those records.
5. Confirm secure HttpOnly cookie flags, exact origin rejection and HTTPS video/resource access.
6. Verify cleanup, monitoring and a restore rehearsal before promoting the portfolio link.

No cloud resource has been created by merely adding this configuration. Native APK/iOS release builds require the SDKs and signing described in README.md.
