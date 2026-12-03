# QA Report — Stage 9

Date: 2026-12-03
Branch: `upgrade/modernization`

## Automated gates (all passing)

`npm run verify` in `client/` runs, in order:

1. `check:health` — no codemod damage (scanned source tree).
2. `typecheck` — `tsc --noEmit`, TypeScript 7.0.2.
3. `lint` — oxlint (only pre-existing warnings; non-blocking).
4. `test` — Vitest, **32/32** across 14 files.
5. `build` — Vite 8 production build.
6. `check:bundle` — see budgets below.

## Accessibility

- Component-level **axe** (`vitest-axe`) assertions: `Footer`, `Navbar`, `ProgressRing`, `RoleCard`, `UiPrimitives`.
- **Skip link** → `#main-content`; `<main tabIndex={-1}>`.
- **Focus management**: on client-side route change, focus moves to `<main>`; scroll resets; `prefers-reduced-motion` respected.
- **`aria-current="page"`** on active nav (Navbar, Sidebar, MobileNav).
- **`aria-live` route announcer** + per-route `document.title`.
- Landmarks: header `<nav aria-label>`, `<aside aria-label>`, `<main>`, `<footer>`, separate legal nav, mobile nav.
- **Link semantics**: navigation uses real `<Link>` anchors (middle-click / open-in-new-tab); `<button>` reserved for actions.
- Decorative icons `aria-hidden`; accessible names on icon-only controls; `role="progressbar"` on `ProgressRing`.
- OTP: 6-digit boxes, paste, `aria-label`, `inputMode="numeric"`, **resend cooldown** (`aria-live`).

## Bundle budgets (`check-bundle-budget.mjs`, passing)

| Metric | Actual | Budget |
| --- | --- | --- |
| entry chunk | 130.4 kB | 200 kB |
| largest async | 423.2 kB (Firebase, on-demand) | 500 kB |
| initial download | 616.5 kB | 1100 kB |
| total JavaScript | 1840.5 kB | 2400 kB |

Firebase is deferred off the critical path (dynamic `import()`; emitted as on-demand async chunks; `getRedirectResult` only on a pending Google-redirect marker).

## Browser smoke test (real Chromium via browse)

- `/` renders hero + trust badges + 6-part Bento + role cards; `document.title = "Overview · EduSetu"`.
- `/definitely-not-a-page` → 404 "Page not found", `<main tabindex="-1">`, announcer, `document.title` set.
- No console errors observed during smoke test.

## Lighthouse 90+

`lighthouse` is not installed in this environment and no production build was
served. Recommended CI/operator step:

```bash
cd client && npm run build
npx lighthouse http://localhost:4173 --view --only-categories=performance,accessibility,best-practices,seo
```

Recorded automated evidence (axe-clean, no initial Firebase, route splitting,
contrast-aware tokens, keyboard + focus semantics, `document.title`, lang,
meta description, `prefers-reduced-motion`, no `target=_blank` without rel)
supports the Lighthouse 90+ target but the numeric score must be captured in
the target environment.

## Cross-browser / responsive

Responsive classes verified for 360px → 1920px in markup (grid breakpoints,
safe-area mobile nav, collapsible sidebar). Cross-browser matrix (Chrome /
Edge / Firefox / Safari) must be run in the operator's CI; not run here.

## Launch checklist

Repository hardening (CI, secrets-in-code, etc.) was completed in earlier
phases; the operator-only blockers remain in
`docs/PRODUCTION_LAUNCH_CHECKLIST.md`.
