# EVANZOFLOW — Frontend

Premium career-management / ATS web client for the **CareerFlow Spring Boot API**.
Graphite-black monochrome UI (#050505), white primary CTAs, Inter + Instrument Serif, and a subtle particle field.

## Requirements
- Node.js 18+ and npm
- The Spring Boot backend running (default `http://localhost:8080`, MySQL required by the backend)

## Quick start
```bash
npm install
cp .env.example .env     # optional; defaults work with the backend on :8080
npm run dev              # http://localhost:5173
npm run build            # production build in dist/
```

## Environment variables
| Variable | Purpose |
|---|---|
| `VITE_API_BASE_URL` | API origin. **Leave empty in development** – Vite proxies `/api`, `/auth`, `/images` to `VITE_PROXY_TARGET`. |
| `VITE_PROXY_TARGET` | Dev/preview proxy target (default `http://localhost:8080`). |
| `VITE_SKILLS_API_BASE_URL` | Skills taxonomy (ESCO, public, keyless). Dev default `/esco-api` is proxied by Vite to `https://ec.europa.eu/esco/api`. In production point it at a reverse/backend proxy. |
| `VITE_GOOGLE_MAPS_API_KEY` | Optional. Enables the interview location picker preview (restrict the key by HTTP referrer). |

### Why the proxy?
The backend's `/auth/**` controller has no CORS annotation and Spring Security does not enable CORS, so browser preflights with an `Authorization` header are rejected. Proxying keeps the browser on one origin. For production, either serve the built app behind the same origin as the API, or add a CORS configuration to the backend and set `VITE_API_BASE_URL`.

## Roles
`CANDIDATE` and `EMPLOYER` (backend `Role` enum). The JWT contains only the email, so the role is read from `GET /api/profile/me`. Route guards are a convenience; the backend (`@PreAuthorize`) is authoritative.

## API contract used (verified against the source)
Auth `POST /auth/register|login` · Profile `GET/PUT/DELETE /api/profile/me`, `POST /api/profile/me/picture` (field `file`) · Skills `GET/POST /api/skill(s)` · Dashboard `GET /api/dashboard/stats` · Jobs `GET /api/jobs`, `/api/jobs/search`, `/api/job/{id}` + employer `POST/PUT/DELETE` · Applications `GET /api/applications/me`, `/api/applications/job/{id}`, `POST /api/application`, `PUT /api/application/{id}/status`, `DELETE /api/application/{id}` · Interviews `GET /api/interviews/candidate|employer`, `POST/PUT/DELETE /api/interview` · Companies `GET /api/companies`, `/search`, `/api/company/{id}`, `/api/company/me`, `POST/PUT/DELETE` · Resumes `/api/resume(s)` · Candidates `GET /api/candidates`, `/search`.

Enums: ApplicationStatus `APPLIED, SCREENING, INTERVIEW, OFFER, REJECTED, WITHDRAWN`; InterviewStatus `SCHEDULED, COMPLETED, CANCELLED`.

## Known backend limitations (UI adapts, nothing is faked)
- **No notifications API** – the bell shows an honest empty state, no badge.
- **No global search** – the navbar search targets job / company / candidate search depending on the page.
- **Interview has no location field** – `InterviewLocationPicker` is isolated and not sent to the API.
- **Resumes are metadata only** (name + URL); there is no upload endpoint. `GET /api/resumes` returns every user's resumes, so the UI filters to the signed-in user (a server-side fix is recommended).
- Applications/interviews return ids and a few names only; the client resolves job/company/candidate names with cached lookups.
- No "jobs of my company" endpoint: employer views page through `/api/jobs` and filter by `companyId`.
- Job create/update/delete are not ownership-checked server-side; the UI only offers them to the owning employer.
- A candidate cannot withdraw (status update and delete are employer-only).
- Skills cannot be fully cleared via `PUT /api/profile/me` (empty `skillIds` is ignored). Profile photos cannot be removed.
- Interview endpoints return all interviews; "upcoming/past" is computed client-side.

## Structure
```
src/
  api/ (axios client + interceptors)   services/ (one per backend area)
  components/{common,layout,particles,brand,auth,jobs,applications,interviews,profile,companies}
  context/ hooks/ layouts/ pages/ routes/ constants/ utils/ styles/
```
The particle field (`components/particles`) is a canvas layer with intensity presets (`auth`, `subtle`, `faint`, `dense`), reduced-motion and mobile handling, and `pointer-events: none`.

## Security
Never commit `.env`. Note: the backend's `application.properties` contains a DB password and JWT secret — move them to environment variables and rotate them before sharing that code.

## Skills
The skill input is an autocomplete (2+ characters, debounced). Suggestions come from existing EVANZOFLOW skills plus the ESCO taxonomy (`services/skillTaxonomyService.js`). Picking an ESCO skill that isn't stored yet registers its canonical name via `POST /api/skill`; free text can't be added from the UI. Note: `POST /api/skill` itself is still open to any signed-in user, so server-side validation is recommended.

## Scroll navigation
Presentation-style: ONE physical gesture = exactly ONE route transition, in sidebar order (Dashboard → … → Profile → footer). Wheel events are grouped into gestures by `src/utils/wheelGesture.js`: accumulate to a small threshold, navigate once, then hard-lock — remaining mouse-burst/trackpad-momentum events are swallowed until the wheel has been quiet for ~240 ms and the slide has finished (a deliberate reversal also counts as a new gesture). Wheel and Arrow/Page keys navigate from anywhere on a page; touch swipes navigate at the page edge so long pages stay readable. Typing fields, dialogs and nested scroll areas are never hijacked. On the last page the wheel scrolls natively to the footer, and going back up needs the page top. Set `REQUIRE_EDGE_FOR_WHEEL = true` in `src/hooks/useSlideNavigation.js` to require reaching a page's edge first (normal wheel scrolling on tall pages). Detail pages (e.g. `/jobs/:id`) sit outside the sequence and scroll normally. The engine has no DOM dependency, so it can be unit-tested.


## v2 — public landing + role-aware workspace
- Logged out: sticky top navbar (no sidebar), landing page `/` with live jobs (`GET /api/jobs?page=0&size=6`), `/jobs`, `/jobs/:id`, `/companies` browsable.
- Logged in: collapsible sidebar workspace. Candidate: Dashboard, Jobs, Applications, Interviews, Companies, Resumes, Profile. Employer: Dashboard, Manage Jobs (`/manage-jobs`), Candidates, Applications, Interviews, Companies, Profile (company setup lives at `/company`).
- Onboarding (`/onboarding`) is role-aware and enforced until `onboarded` is true.
- API client: `src/api/axios.js`. Default target is `http://localhost:8080`; the shipped `.env` leaves `VITE_API_BASE_URL` empty so Vite proxies to it in dev (no CORS). Remove that line to call the backend directly.
- Images: put `hero.jpg`, `candidate.jpg`, `employer.jpg` in `public/assets/`.
- The employer's company is found via `GET /api/companies` (`ownerId` = your user id).

## v4 notes
- `src/utils/media.js` → `formatMediaUrl()` (profile photos + resumes; Windows paths become `http://localhost:8080/uploads/...`). Override host with `VITE_MEDIA_BASE_URL`.
- Vite no longer proxies `/images` (it was shadowing `public/images` header photos).
