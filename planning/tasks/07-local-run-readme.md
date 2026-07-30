# Task 07 — Local-run README

## Owner request
Update the README with local requirements such as Docker CLI/runtime and provide the steps needed to configure authentication, log in, and start the application.

## Outcome
Created `README.md` with:
- Node.js 22+ and npm requirements;
- tested Node/npm versions;
- interactive PostgreSQL/Supabase options;
- Docker CLI/Engine/Desktop/Compose marked optional and unavailable on the verified host;
- PGlite as the validated Docker-free database/E2E path;
- ignored `.env.local` preparation;
- secure bcrypt/session-secret setup;
- value-free environment verification;
- deliberate migration commands;
- development and production-style startup;
- `/login` instructions using locally configured credentials;
- type, lint, unit, DB, build, E2E, audit, and staged-secret commands;
- routes, ports, troubleshooting, and security boundaries.

## Executed verification
- `npm run dev` reached Ready state.
- `/login` returned HTTP 200 and contained the login form.
- `/api/health` returned HTTP 200/ok.
- Residual Next.js child process was terminated.
- Generated `next-env.d.ts` change was restored.
- Staged-secret and diff gates passed.

## Artifact and commit
- `README.md`
- `b69499bb25ffacfcb3c4d740a19e7c6eae4f7db4`

## Status
Completed and pushed.
