# 🗺️ EduSetu UI/UX Implementation Roadmap

**Execution Strategy:** Incremental, non-breaking, test-verified progression.  
**Rule:** No application code modification or stage advancement without prior stage test verification.

---

## Stage Breakdown & Gates

```mermaid
graph TD
    S0[Stage 0: Audit & Docs] -->|Approved| S1[Stage 1: Core Design Primitives]
    S1 -->|Tests Pass| S2[Stage 2: Persistent App Shell]
    S2 -->|Tests Pass| S3[Stage 3: Auth Split-Screen]
    S3 -->|Auth Regressions Pass| S4[Stage 4: Landing Page & Bento Grid]
    S4 -->|Tests Pass| S5[Stage 5: Student Dashboard]
    S5 -->|Tests Pass| S6[Stage 6: Teacher Dashboard]
    S6 -->|Tests Pass| S7[Stage 7: Parent Dashboard]
    S7 -->|Tests Pass| S8[Stage 8: Admin Dashboard]
    S8 -->|Full QA & Lighthouse 90+| S9[Stage 9: Production Release]
```

---

### Stage 0: Audit & Architecture Documentation (COMPLETED ✅)
- Inspect codebase dependencies, routing monolith, and visual patterns.
- Deliver: `docs/UI_UX_AUDIT.md`, `docs/DESIGN_SYSTEM_SPEC.md`, `docs/UI_UX_IMPLEMENTATION_ROADMAP.md`.

---

### Stage 1: Design System Primitives & Tokens (COMPLETED ✅)
- **Goal:** Create zero-dependency, accessible component primitives inside `client/src/components/ui/`:
  - `Button.jsx`, `Input.jsx`, `Card.jsx`, `Badge.jsx`, `Skeleton.jsx`, `Toast.jsx` & `ToastContext.jsx`
- **Verification Gate:**
  - Unit tests for every UI primitive (`UiPrimitives.test.jsx`, plus WCAG checks via `vitest-axe`).
  - WCAG focus outlines and contrast.

### Link semantics & accessibility (COMPLETED ✅)
- Real `<Link>` anchors on navigation, skip link, focus management on route change, `aria-current`, per-route `document.title`, and an `aria-live` route announcer.

---

### Stage 2: Application Shell & Persistent Navigation
- **Goal:** Create a responsive, persistent shell (`AppShell.jsx`):
  - Collapsible sidebar for authenticated views with active route indicators.
  - Slim header with notifications bell, user avatar, and role badge.
  - Mobile bottom navigation bar for quick student/teacher actions.
- **Verification Gate:**
  - Zero disruption to current routing in `App.jsx`.

---

### Stage 3: Split-Screen Authentication Experience
- **Goal:** Redesign `LoginPage.jsx` and `RegisterPage.jsx`:
  - 50/50 desktop split layout (Left: Branded illustrations & real live stats; Right: Clean auth form).
  - Prominent "Continue with Google" one-click button.
  - Accessible 6-digit OTP boxes with paste support and cooldown timer.
- **Verification Gate:**
  - Google Login and Brevo OTP registration must pass end-to-end.
  - Backend role authorization remains untouched.

---

### Stage 4: High-Converting Landing Page & Bento Grid
- **Goal:** Modernize Home overview in `App.jsx`:
  - Clean hero with interactive role-preview tabs (Student, Teacher, Parent).
  - 6-part feature Bento Grid showcasing real EduSetu capabilities.
  - Trust badges, feature deep-dives, and responsive footer.

---

### Stages 5 - 8: Role Dashboards Modernization
Shared foundation completed ✅: `AppShell`, role-aware `Sidebar` + `MobileNav`, `StatCard`, accessible `ProgressRing`, consistent `StatCard` metrics, real `<Link>` tiles, per-route a11y. Existing role dashboards already provide the domain pieces; remaining deep per-role redesigns are incremental.
- **Stage 5 (Student):** attendance `ProgressRing`, classes, AI doubt solver, courses, report cards. (shared primitives added)
- **Stage 6 (Teacher):** class roster, attendance sheet, homework grading queue, gradebook, messages, marketplace. (already present + shared shell)
- **Stage 7 (Parent):** child learning feed, attendance alerts, teacher messaging, AI insights. (already present + shared shell)
- **Stage 8 (Admin):** analytics overview, user approval tables, audit log viewer, marketplace. (already present + shared shell)

---

### Stage 9: QA, Performance & Production Release
- Automated gates green; axe-clean components; bundle budgets; browser smoke test. See `docs/QA_REPORT.md`. (COMPLETED ✅ in-repo)
- Full Lighthouse performance and accessibility audit (target 90+). (recommended CI step; not run in this sandbox)
- Cross-browser and responsive testing (360px mobile up to 1920px desktop). (markup verified; operator matrix pending)
- Final Git push to Render production. (push branch; production deploy is operator action; **do not** merge blindly)
