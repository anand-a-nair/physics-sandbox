# Running & Deployment

The app is a **fully static site** (see [DESIGN.md §11](DESIGN.md#11-distribution-model-static-site)): the production build is a folder of HTML/JS/CSS with no server component. That means "deploy" is always the same operation — serve the `dist/` folder — whether locally or on any static host.

## Run Locally

**Prerequisites**: Node.js 20+ and npm.

```bash
npm install        # once
npm run dev        # dev server with hot reload → http://localhost:5173
npm test           # physics unit tests (conservation laws, vector math)
npm run build      # type-check + production bundle → dist/
npm run preview    # serve the production bundle locally → http://localhost:4173
```

`npm run dev` is the day-to-day loop. `npm run preview` exists to check the *production* build behaves identically before deploying — it serves exactly what a cloud host would.

## Deploy to Cloud

### GitHub Pages (included, automated)

The repo ships a workflow at [.github/workflows/deploy.yml](../.github/workflows/deploy.yml) that runs tests, builds, and deploys to GitHub Pages on every push to `main` (and on manual dispatch).

**One-time setup**: in the GitHub repo, go to **Settings → Pages → Source** and select **GitHub Actions**. After the next push to `main`, the app is live at:

```
https://anand-a-nair.github.io/physics-sandbox/
```

The build works under that `/physics-sandbox/` subpath because Vite is configured with `base: './'` (relative asset URLs) in [vite.config.ts](../vite.config.ts) — the same bundle also works at a domain root, so no per-host rebuild configuration is needed.

Note the workflow runs `npm test` before building: a physics regression (broken conservation law) blocks the deploy.

### Other static hosts

Any of these work with zero code changes:

| Host | Settings |
|------|----------|
| Netlify | Build command `npm run build`, publish directory `dist` |
| Vercel | Framework preset "Vite" (auto-detects), output `dist` |
| Cloudflare Pages | Build command `npm run build`, output directory `dist` |

No environment variables are required for any of them.

## When would this need a backend?

Only if a feature genuinely requires server state — e.g., a shared gallery of user-created simulations, or collaborative editing. The current save/load scope ([SCOPE.md](SCOPE.md)) is client-side JSON (download/upload or localStorage), which needs no server. Per the learning-first philosophy ([LEARNING.md](LEARNING.md)), stay static as long as possible: a static site has nothing to operate, so all learning time goes into the physics.
