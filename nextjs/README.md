# Lentes Pura Vida: Next.js on vinext (Cloudflare Workers)

Rebuild of lentespuravida.com, branch `nextjs`. Rules in `CLAUDE.md`; status, commands, test results and decisions in
`BUILD_NOTES.md`. There is no deploy script on purpose.

Quick start (all local, never touches Cloudflare):

```
npm install
cp .dev.vars.example .dev.vars
npm run db:migrate:local
npm run dev                      # http://localhost:5173 on workerd
npm test                         # unit tests
npm run build && npm run start   # production build on the local runtime, http://localhost:8787
BASE=http://localhost:8787 npm run test:urls
BASE=http://localhost:8787 START_LOG=<server log> npm run test:e2e
BASE=http://localhost:8787 npm run shots        # screenshots to /workspace/out/lentes-nextjs/shots
```

Home banners and tiles (and the swappable people photos) live in `src/data/merch.ts`; photos are built by
`node scripts/build-people.mjs` (sources and licenses in BUILD_NOTES.md).
