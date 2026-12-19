<div align="center">

<h1>
  <img src="./frontend/public/favicon.svg" alt="EvanzoFlow logo" width="32" height="32" />
  EvanzoFlow
</h1>

<a href="https://evanzoflow.vercel.app">
  <img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&size=22&pause=1000&color=2F81F7&center=true&width=780&lines=AI-Powered+Full-Stack+Job+Portal+%26+Career+Pipeline;AI+Resume+Analyzer+%2B+JD+Generator+%2B+Job-Fit+Matching;Spring+Boot+%2B+React+%2B+TiDB+Cloud+%2B+Redis;Gemini+AI+%2B+Cloudinary+%2B+JWT+Security;Deployed+on+Vercel+%26+Render+(Singapore)" alt="EvanzoFlow — AI-Powered Full-Stack Job Portal & Career Pipeline" />
</a>




<br /><br />

[![Live App](https://img.shields.io/badge/LIVE_APP-evanzoflow.vercel.app-09090B?style=for-the-badge&logo=vercel&logoColor=white)](https://evanzoflow.vercel.app)
[![Live API](https://img.shields.io/badge/LIVE_API-/api/jobs-18181B?style=for-the-badge&logo=render&logoColor=white)](https://evanzoflow-api.onrender.com/api/jobs)
[![Status](https://img.shields.io/badge/STATUS-LIVE_v1.0-10B981?style=for-the-badge)](#live-deployment)
[![License](https://img.shields.io/badge/LICENSE-MIT-3B82F6?style=for-the-badge)](./LICENSE)

<br />

![Java](https://img.shields.io/badge/Java-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![Spring Security](https://img.shields.io/badge/Spring_Security-6DB33F?style=for-the-badge&logo=springsecurity&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)
<br />
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![TiDB Cloud](https://img.shields.io/badge/TiDB_Cloud-DC150B?style=for-the-badge&logo=mysql&logoColor=white)
![Upstash Redis](https://img.shields.io/badge/Upstash_Redis-00E9A3?style=for-the-badge&logo=redis&logoColor=09090B)
![Cloudinary](https://img.shields.io/badge/Cloudinary-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)
![Gemini AI](https://img.shields.io/badge/Gemini_AI-4285F4?style=for-the-badge&logo=googlegemini&logoColor=white)

</div>

<br />

> **EvanzoFlow** is a full-stack job portal and career pipeline tracking platform built with **Spring Boot**, **React (Vite)**, **TiDB Cloud**, **Upstash Redis**, **Cloudinary**, and **Google Gemini AI**. It brings together role-based job discovery, company directories, application and interview pipelines, resume management, live ESCO skill autocomplete, and Gemini-powered AI career tools in one cloud-deployed monorepo.

---

## Core Capabilities

<table>
  <tr>
    <td width="33%" align="center" valign="top">
      <br />
      <img src="[https://api.iconify.design/lucide/file-search.svg?color=%23EC4899&height=44](https://api.iconify.design/lucide/file-search.svg?color=%23EC4899&height=44)" alt="AI Resume Analyzer" />
      <h3>AI Resume Analyzer</h3>
      <p>
        Extracts resume text via <code>PdfTextExtractorService</code> and sends it to the <strong>Google Gemini API</strong> (<code>AiFeatureService</code>) for structured resume review and feedback.
      </p>
      <br />
    </td>
    <td width="33%" align="center" valign="top">
      <br />
      <img src="[https://api.iconify.design/lucide/pen-tool.svg?color=%23A855F7&height=44](https://api.iconify.design/lucide/pen-tool.svg?color=%23A855F7&height=44)" alt="AI JD Generator" />
      <h3>AI JD Generator</h3>
      <p>
        Helps employers draft structured, ready-to-publish job descriptions with responsibilities, requirements, and nice-to-have skills using <strong>Gemini AI</strong>.
      </p>
      <br />
    </td>
    <td width="33%" align="center" valign="top">
      <br />
      <img src="[https://api.iconify.design/lucide/target.svg?color=%23F43F5E&height=44](https://api.iconify.design/lucide/target.svg?color=%23F43F5E&height=44)" alt="AI Job-Fit Matching" />
      <h3>AI Job-Fit Matching</h3>
      <p>
        Evaluates candidate resumes against job listings to generate AI-backed fit scoring and matching insights directly inside the hiring workflow.
      </p>
      <br />
    </td>
  </tr>
  <tr>
    <td width="33%" align="center" valign="top">
      <br />
      <img src="[https://api.iconify.design/lucide/search.svg?color=%2338BDF8&height=44](https://api.iconify.design/lucide/search.svg?color=%2338BDF8&height=44)" alt="Job Discovery" />
      <h3>Job Discovery &amp; Filters</h3>
      <p>
        Paginated job board (<code>GET /api/jobs</code>) backed by <code>JobController</code> and <code>JobService</code>, supporting search and filtering by title, skill, or location.
      </p>
      <br />
    </td>
    <td width="33%" align="center" valign="top">
      <br />
      <img src="[https://api.iconify.design/lucide/layers.svg?color=%2310B981&height=44](https://api.iconify.design/lucide/layers.svg?color=%2310B981&height=44)" alt="Application Pipeline" />
      <h3>Application Pipeline</h3>
      <p>
        End-to-end submission and status tracking managed through <code>ApplicationController</code>, <code>ApplicationService</code>, and <code>ApplicationRepo</code> on TiDB Cloud.
      </p>
      <br />
    </td>
    <td width="33%" align="center" valign="top">
      <br />
      <img src="[https://api.iconify.design/lucide/calendar.svg?color=%23F59E0B&height=44](https://api.iconify.design/lucide/calendar.svg?color=%23F59E0B&height=44)" alt="Interview Scheduling" />
      <h3>Interview Scheduling</h3>
      <p>
        Dedicated <code>InterviewService</code> workflow linked with applications to schedule and track upcoming candidate interviews, with optional Google Maps location preview.
      </p>
      <br />
    </td>
  </tr>
  <tr>
    <td width="33%" align="center" valign="top">
      <br />
      <img src="[https://api.iconify.design/lucide/shield.svg?color=%2322C55E&height=44](https://api.iconify.design/lucide/shield.svg?color=%2322C55E&height=44)" alt="Auth & Security" />
      <h3>Role-Based Auth &amp; JWT</h3>
      <p>
        Separate <strong>Candidate</strong> and <strong>Employer</strong> route gates in <code>App.jsx</code>, protected by Spring Security, stateless HS256 JWT tokens, and BCrypt password hashing.
      </p>
      <br />
    </td>
    <td width="33%" align="center" valign="top">
      <br />
      <img src="[https://api.iconify.design/lucide/briefcase.svg?color=%2360A5FA&height=44](https://api.iconify.design/lucide/briefcase.svg?color=%2360A5FA&height=44)" alt="Company Directory & Profiles" />
      <h3>Companies &amp; Profiles</h3>
      <p>
        Company directory (<code>CompanyService</code>) with verification flags, plus guided candidate onboarding (<code>ProfileService</code>) and profile-completion tracking.
      </p>
      <br />
    </td>
    <td width="33%" align="center" valign="top">
      <br />
      <img src="[https://api.iconify.design/lucide/bar-chart-2.svg?color=%23FBBF24&height=44](https://api.iconify.design/lucide/bar-chart-2.svg?color=%23FBBF24&height=44)" alt="Dashboard Metrics" />
      <h3>Dashboard Metrics</h3>
      <p>
        <code>DashboardService</code> aggregates submitted applications, scheduled interviews, active offers, and profile-completion status in one personal workspace.
      </p>
      <br />
    </td>
  </tr>
  <tr>
    <td width="33%" align="center" valign="top">
      <br />
      <img src="[https://api.iconify.design/lucide/cloud.svg?color=%236366F1&height=44](https://api.iconify.design/lucide/cloud.svg?color=%236366F1&height=44)" alt="Resume Hub & Cloudinary" />
      <h3>Resume Hub &amp; Cloudinary</h3>
      <p>
        Profile avatars and PDF/DOCX resumes are uploaded and delivered via <strong>Cloudinary</strong> (<code>ResumeService</code> &amp; <code>FileStorageService</code>) with cloud-name URL checks.
      </p>
      <br />
    </td>
    <td width="33%" align="center" valign="top">
      <br />
      <img src="[https://api.iconify.design/lucide/file-text.svg?color=%2314B8A6&height=44](https://api.iconify.design/lucide/file-text.svg?color=%2314B8A6&height=44)" alt="PDF Text Extraction" />
      <h3>PDF Text Extraction</h3>
      <p>
        Server-side resume parsing via <code>PdfTextExtractorService</code> pulls structured text from stored documents before feeding them into Gemini AI workflows.
      </p>
      <br />
    </td>
    <td width="33%" align="center" valign="top">
      <br />
      <img src="[https://api.iconify.design/lucide/zap.svg?color=%2300E9A3&height=44](https://api.iconify.design/lucide/zap.svg?color=%2300E9A3&height=44)" alt="Redis Cache & ESCO API" />
      <h3>Redis Cache &amp; ESCO Skills</h3>
      <p>
        TLS-encrypted <strong>Upstash Redis</strong> caching (<code>GET</code>/<code>SET</code>/<code>UNLINK</code>) plus a Vercel <code>/esco-api</code> rewrite proxy for CORS-free live skill autocomplete.
      </p>
      <br />
    </td>
  </tr>
</table>

---

## System Architecture

EvanzoFlow runs as a decoupled monorepo with Render, TiDB Cloud, and Upstash Redis co-located in **Singapore (`ap-southeast-1`)** to keep backend latency low:

```mermaid
flowchart TB
  USER(("Candidate / Employer"))

  subgraph CLIENT["CLIENT LAYER - Vercel"]
    ROUTES["Route and Role Gates<br/>App.jsx"]
    JOB_UI["Jobs and Discovery<br/>pages/"]
    APPLY_UI["Applications and Interviews<br/>pages/"]
    PROF_UI["Profiles and Resumes<br/>pages/"]
    AI_UI["AI Tools<br/>components/ai/"]
    AXIOS["HTTP Client<br/>axios.js"]
    PROXY["Vercel Rewrite Proxy<br/>/esco-api and SPA fallback"]
  end

  subgraph HIRING["JOBS AND HIRING - Render Docker"]
    JOB_CTRL["Job Endpoints<br/>JobController.java"]
    JOB_SVC["Job Management<br/>JobService.java"]
    COMP_SVC["Company Directory<br/>CompanyService.java"]
    APP_CTRL["Application Endpoints<br/>ApplicationController.java"]
    APP_SVC["Application Pipeline<br/>ApplicationService.java"]
    INT_SVC["Interview Scheduling<br/>InterviewService.java"]
    DASH_SVC["Dashboard Metrics<br/>DashboardService.java"]
  end

  subgraph IDENTITY["IDENTITY AND PROFILES"]
    AUTH_CTRL["Auth Endpoints<br/>AuthController.java"]
    SEC["JWT and BCrypt Security<br/>security/"]
    PROF_SVC["Profile and Onboarding<br/>ProfileService.java"]
  end

  subgraph AI_FILES["AI AND FILES"]
    AI_SVC["AI Feature Workflows<br/>AiFeatureService.java"]
    PDF_SVC["Resume Text Extraction<br/>PdfTextExtractorService.java"]
    RES_SVC["Resume Management<br/>ResumeService.java"]
    FILE_SVC["File Storage<br/>FileStorageService.java"]
  end

  subgraph DATA["BACKEND PERSISTENCE - Singapore"]
    APP_MOD["Application Record<br/>Application.java"]
    APP_REPO["Application Repo<br/>ApplicationRepo.java"]
    USER_REPO["User Repo<br/>UserRepo.java"]
    TIDB[("TiDB Cloud (MySQL)<br/>TLS Port 4000")]
    REDIS[("Upstash Redis Cache<br/>TLS Port 6379")]
  end

  subgraph EXT["EXTERNAL CLOUD APIS"]
    GEMINI{{"Google Gemini API"}}
    CLOUD{{"Cloudinary"}}
    ESCO{{"ESCO Skills API"}}
  end

  USER -->|"uses"| ROUTES
  ROUTES --> JOB_UI
  ROUTES --> APPLY_UI
  ROUTES --> PROF_UI
  ROUTES --> AI_UI

  JOB_UI -.-> AXIOS
  APPLY_UI -.-> AXIOS
  PROF_UI -.-> AXIOS
  AI_UI -.-> AXIOS
  JOB_UI -->|"skill search"| PROXY
  PROXY -->|"HTTPS"| ESCO

  AXIOS -->|"HTTPS REST"| JOB_CTRL
  AXIOS -->|"HTTPS REST"| APP_CTRL
  AXIOS -->|"HTTPS REST"| AUTH_CTRL
  AXIOS -->|"HTTPS REST"| AI_SVC

  JOB_CTRL -.->|"delegates"| JOB_SVC
  APP_CTRL -->|"delegates"| APP_SVC
  APP_SVC -.->|"interviews"| INT_SVC
  APP_SVC --> APP_REPO
  APP_SVC --> USER_REPO

  AUTH_CTRL -.->|"authenticates"| SEC
  PROF_SVC -.-> USER_REPO

  AI_SVC -->|"analysis"| GEMINI
  AI_SVC -->|"extracts text"| PDF_SVC
  AI_SVC -->|"downloads"| FILE_SVC
  RES_SVC -.->|"stores"| FILE_SVC
  FILE_SVC -->|"upload / download"| CLOUD

  APP_MOD --> TIDB
  APP_REPO -.->|"queries"| TIDB
  USER_REPO -.->|"queries"| TIDB
  COMP_SVC -.-> TIDB
  DASH_SVC -.->|"aggregates"| TIDB
  HIRING -.->|"GET / SET / UNLINK"| REDIS

  style CLIENT fill:none,stroke:#38BDF8,stroke-width:1.5px
  style HIRING fill:none,stroke:#10B981,stroke-width:1.5px
  style IDENTITY fill:none,stroke:#F59E0B,stroke-width:1.5px
  style AI_FILES fill:none,stroke:#EC4899,stroke-width:1.5px
  style DATA fill:none,stroke:#818CF8,stroke-width:1.5px
  style EXT fill:none,stroke:#A855F7,stroke-width:1.5px
```

> **Interactive Source-Linked Map:** Want to click any backend/frontend box to jump straight to its file on GitHub? [**Open EvanzoFlow on GitDiagram ↗**](https://gitdiagram.com/suryansh-paul/evanzoflow?utm_source=readme&utm_medium=picture)

---

## Live Deployment

| Service | Host | Region | URL / Endpoint |
| :--- | :--- | :--- | :--- |
| **Frontend** | Vercel (`frontend/`) | Global Edge | [`evanzoflow.vercel.app`](https://evanzoflow.vercel.app) |
| **Backend API** | Render Docker (`backend/`) | Singapore | [`evanzoflow-api.onrender.com`](https://evanzoflow-api.onrender.com) |
| **Public API Check** | Spring Data Paginated JSON | Singapore | [`/api/jobs`](https://evanzoflow-api.onrender.com/api/jobs) |
| **Database** | TiDB Cloud (MySQL-compatible) | Singapore (`ap-southeast-1`) | Private TLS (Port `4000`) |
| **Cache** | Upstash Redis | Singapore (`ap-southeast-1`) | Private TLS (Port `6379`) |

> **Free-Tier Cold Starts:** Render's free tier spins down after periods of inactivity, so the first request after an idle window typically takes **50 seconds or more** to wake up. Once warm, requests respond normally.

---

## Project Structure

```text
EvanzoFlow/
├── backend/                                        # Dockerized Spring Boot REST API
│   ├── .mvn/                                       # Maven wrapper config
│   ├── src/main/java/com/evan/careerflow/
│   │   ├── controller/                             # AuthController, JobController, ApplicationController, etc.
│   │   ├── service/                                # Job, Company, Application, Interview, Profile, Dashboard,
│   │   │                                           # Resume, FileStorage, PdfTextExtractor, AiFeature services
│   │   ├── security/                               # Spring Security config & JWT authentication
│   │   ├── models/                                 # JPA entities (e.g., Application.java)
│   │   └── repo/                                   # Spring Data repositories (UserRepo, ApplicationRepo, etc.)
│   ├── Dockerfile                                  # Multi-stage Maven build -> Java runtime image
│   ├── mvnw / mvnw.cmd                             # Maven wrapper scripts
│   └── pom.xml                                     # Dependencies & build config
├── frontend/                                       # React + Vite client
│   ├── public/                                     # Static assets
│   ├── src/
│   │   ├── api/axios.js                            # Axios client reading VITE_API_BASE_URL
│   │   ├── components/ai/                          # AI tools UI components
│   │   ├── constants/index.js                      # App constants & optional Google Maps key
│   │   ├── pages/                                  # Jobs, applications, interviews, profiles, resumes
│   │   ├── services/skillTaxonomyService.js        # ESCO API client (/esco-api)
│   │   ├── utils/                                  # googleMaps.js, media.js
│   │   └── App.jsx                                 # Route and role gates (candidate / employer)
│   ├── .env.example                                # Local dev environment template
│   ├── index.html                                  # Entry HTML & metadata
│   ├── package.json                                # Frontend dependencies & scripts
│   ├── tailwind.config.js                          # Tailwind styling config
│   ├── vercel.json                                 # /esco-api rewrite + SPA fallback routing
│   └── vite.config.js                              # Local dev proxy to http://localhost:8080
└── README.md
```

---

## Getting Started

### Prerequisites

| Requirement | Purpose |
| :--- | :--- |
| **Java JDK** | Runs the Spring Boot backend (Maven wrapper included in `backend/`) |
| **Node.js & npm** | Installs and runs the React + Vite frontend |
| **MySQL / TiDB Cloud** | Relational persistence for users, companies, jobs, and applications |
| **Redis / Upstash Redis** | Caching layer (`SPRING_DATA_REDIS_SSL_ENABLED=true` for Upstash TLS) |
| **Docker** *(optional)* | Mirrors the Render production container build |
| **Cloudinary & Gemini keys** | Required for resume/avatar uploads and AI features |

### 1. Clone the repository

```bash
git clone https://github.com/suryansh-paul/evanzoflow.git
cd evanzoflow
```

### 2. Run the backend (`backend/`)

Set these environment variables in your IDE run configuration, shell, or local environment (**never commit real credentials**):

| Variable | Description |
| :--- | :--- |
| `SPRING_DATASOURCE_URL` | JDBC URL (local MySQL or TiDB Cloud with `sslMode=VERIFY_IDENTITY&enabledTLSProtocols=TLSv1.2,TLSv1.3`) |
| `SPRING_DATASOURCE_USERNAME` | Database username |
| `DB_PASSWORD` | Database password |
| `SPRING_DATA_REDIS_HOST` | Redis endpoint hostname |
| `SPRING_DATA_REDIS_PORT` | Redis port (`6379`) |
| `SPRING_DATA_REDIS_USERNAME` | Redis username (`default` for Upstash) |
| `SPRING_DATA_REDIS_PASSWORD` | Redis password / read-write token |
| `SPRING_DATA_REDIS_SSL_ENABLED` | `true` for Upstash TLS, `false` for local plain Redis |
| `JWT_SECRET` | Random Base64 secret (at least 32 bytes for HS256) |
| `GEMINI_API_KEY` | Google Gemini API key |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary API secret |
| `CORS_ALLOWED_ORIGINS` | Comma-separated allowed frontend origins (no trailing slash) |
| `JAVA_TOOL_OPTIONS` | Optional JVM tuning (production uses `-Xmx256m -XX:+UseSerialGC` on 512 MB RAM) |

Start the API:

```bash
cd backend
./mvnw spring-boot:run
```

On Windows PowerShell:

```powershell
cd backend
.\mvnw.cmd spring-boot:run
```

The local backend runs on `http://localhost:8080`.

### 3. Run the frontend (`frontend/`)

```bash
cd frontend
npm install
npm run dev
```

* **Local Development:** Leave `VITE_API_BASE_URL` empty (see `frontend/.env.example`) so Vite proxies `/api`, `/auth`, `/images`, and `/esco-api` to `http://localhost:8080` without CORS errors.
* **Production Builds (Vercel):** Set `VITE_API_BASE_URL` and `VITE_MEDIA_BASE_URL` to your deployed backend origin (no trailing slash). `VITE_GOOGLE_MAPS_API_KEY` is optional for the interview location picker preview.

### 4. Build backend with Docker (Optional)

```bash
cd backend
docker build -t evanzoflow-api .
docker run -p 8080:8080 --env-file .env evanzoflow-api
```

---

## Security & Engineering Standards

| Standard | Current Implementation |
| :--- | :--- |
| **No Hardcoded Secrets** | API keys, DB passwords, Redis tokens, and JWT secrets are injected via environment variables in Render/Vercel and excluded from Git |
| **Stateless JWT Auth** | Protected routes are guarded by Spring Security using HS256 JWTs signed with a fresh 512-bit (64-character Base64) production secret |
| **Password Hashing** | Passwords are hashed using Spring Security's BCrypt adaptive encoder |
| **Strict CORS Allowlist** | Production `CORS_ALLOWED_ORIGINS` trusts only `[https://evanzoflow.vercel.app](https://evanzoflow.vercel.app)` (no wildcard `*` or `localhost` origins) |
| **Encrypted Cloud Transport** | TiDB Cloud enforces TLS (`VERIFY_IDENTITY`, TLS 1.2/1.3) and Upstash Redis communicates over TLS/SSL |
| **Parameterized Persistence** | Database operations go through Spring Data JPA / Hibernate, protecting standard queries against SQL injection |
| **Media URL Validation** | Cloudinary cloud-name validation checks resume download URLs |

---



## License

This project is licensed under the **MIT License** — see the [`LICENSE`](./LICENSE) file for details.

---

<div align="center">

<br />

## **EvanzoFlow**

*Built to track every role, application, and interview — without the spreadsheet chaos.*

<br />

[![Launch EvanzoFlow](https://img.shields.io/badge/LAUNCH_EVANZOFLOW-evanzoflow.vercel.app-09090B?style=for-the-badge&logo=vercel&logoColor=white)](https://evanzoflow.vercel.app)

<br />

<sub>Built by <a href="[https://github.com/Suryansh-Paul](https://github.com/Suryansh-Paul)">Suryansh Paul</a> &bull; Full-Stack Java &amp; React Portfolio Project</sub>

</div>
