# EduSetu SOLID Architecture Guide

This codebase is structured around the five SOLID principles across both `client/` and `server/`.

## 1. Single Responsibility Principle (SRP)

### Backend (`server/src/`)
- **HTTP Assembly (`server/src/app.js`)**: Express middleware wiring, security headers, CORS, router mounting, and global error handling.
- **Rate Limiting (`server/src/middleware/rateLimiters.js`)**: Shared limiter instances and store builder (`apiLimiter`, `authLimiter`, `otpLimiter`, `adminLimiter`, `createAiLimiter`), reused across `app.js`, `studentRoutes.js`, `parentRoutes.js`, and `teacherRoutes.js`.
- **Curriculum Data (`server/src/data/curriculumData.js`)**: Static K-12 curriculum knowledge base separated from AI inference logic.
- **AI Orchestration (`server/src/services/aiOrchestratorService.js`)**: Safety guardrails, caching, multi-turn history lookup, fallback policies, and safe error classification separated from `server/src/controllers/aiController.js`.
- **Tutor Discovery (`server/src/controllers/tutorDiscoveryController.js`)**: HTTP-only endpoints delegate search, recommendations, profiles, comparisons, persistence queries, and API response shaping to `services/`, `repositories/`, and `presenters/tutorPresenter.js`.
- **Password Login (`server/src/services/passwordLoginService.js`)**: Credential validation, timing equalization, account-state checks, and role restrictions are isolated from cookies and response handling in `authController.js`.

### Frontend (`client/src/`)
- **App Shell (`client/src/App.jsx`)**: Top-level layout (`Navbar`, `ViewRenderer`, `Footer`) and auth loading state.
- **Routing (`client/src/router/routes.js`, `client/src/hooks/useAppRouter.js`, `client/src/router/ViewRenderer.jsx`)**: React Router v7 owns history, back/forward and path matching. `routes.js` stays the single declarative route table, `ViewRenderer` maps it to `<Routes>`/`<Route>`, and `useAppRouter` adapts the router hooks to the app's view-name navigation API. Unknown paths render a 404 page instead of a blank screen.
- **Typed Router Boundary (`client/src/router/routes.ts`, `client/src/hooks/useAppRouter.ts`, `client/src/services/httpHelper.ts`)**: Route/view names, roles, admin tabs and the API result envelope are typed. `npm run typecheck` (`tsc --noEmit`) gates this boundary in `npm run verify` and CI; the rest of the client remains JavaScript for incremental adoption.
- **Route-Level Code Splitting (`client/src/router/lazyPages.js`, `client/src/router/RouteFallback.jsx`)**: Landing and auth screens stay eager; role dashboards, AI workspaces, admin console, tutor pages and classroom load through `React.lazy` behind a shared `<Suspense>` fallback. `npm run check:bundle` enforces entry, lazy-chunk, initial-download and total-JS budgets after every build.
- **Health Check Hook (`client/src/hooks/useBackendHealth.js`)**: Backend connectivity state separated from routing and layout.
- **Home Page (`client/src/pages/HomePage.jsx`)**: Landing Hero and role overview separated from `App.jsx`.
- **HTTP Envelope Adapter (`client/src/services/httpHelper.js`)**: Standardized `{ success, data, status, error }` handling and query-string construction.

## 2. Open/Closed Principle (OCP)

- **AI Provider Registry (`server/src/services/aiProvider.js`)**: Providers are registered in a `Map` via `registerAIProvider(name, provider)` and resolved via `getAIProvider(name)` without modifying `aiOrchestratorService.js` or `aiController.js`.
- **View & Role Quick-Action Registries (`client/src/router/ViewRenderer.jsx`, `client/src/config/roleActions.js`)**: Adding a new role action button or route extends a configuration map instead of adding `if/else` or ternary branches in `App.jsx`.

## 3. Liskov Substitution Principle (LSP)

- **Unified AI Provider Contract (`server/src/services/ai/BaseAIProvider.js`)**: Both `MockAIProvider` (`server/src/services/ai/MockAIProvider.js`) and `OpenAIProvider` (`server/src/services/ai/OpenAIProvider.js`) extend `BaseAIProvider` and implement `generate(task, payload)`, making mock and external LLM providers interchangeable at call sites.

## 4. Interface Segregation Principle (ISP)

- **Segregated Teacher Services (`client/src/services/teacher/`)**: Split into domain-specific interfaces:
  - `profileService.js` (profile, dashboard, AI insights)
  - `sessionService.js` (live classes, resources, notes, feedback)
  - `rosterService.js` (assigned students & summaries)
  - `attendanceService.js` (attendance marking & summaries)
  - `homeworkService.js` (assignments, submissions, attachments, grading)
  - `marksService.js` (marks & cumulative results)
  - `client/src/services/teacherService.js` remains as a compatibility barrel export.

## 5. Dependency Inversion Principle (DIP)

- **AI Controller -> Orchestrator -> `BaseAIProvider` (`aiController.js` -> `aiOrchestratorService.js` -> `aiProvider.js`)**: High-level controller endpoints depend on orchestrator and provider abstractions rather than concrete OpenAI HTTP transport or static curriculum data.
- **Rate Limiter Store Abstraction (`buildRateLimitStore` in `rateLimiters.js`)**: Limiters depend on a store builder that resolves Redis when available or falls back to memory.
- **Tutor and Login Repositories (`server/src/repositories/`)**: Application services depend on focused query contracts rather than on controller-level Sequelize calls, allowing repository injection in service tests.
