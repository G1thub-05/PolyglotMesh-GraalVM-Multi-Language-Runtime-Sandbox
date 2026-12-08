# PolyglotMesh � GraalVM Multi-Language Runtime Sandbox

![polyglotmesh-github-header](docs/polyglotmesh-github-header.svg)

## Core Architecture & Key Features

* **Pre-Warmed Shared GraalVM Engine:** Uses a singleton `@PostConstruct` `Engine` instance across lightweight `Context` executions to eliminate cold-start initialization delays.
* **Zero-Serialization Shared Memory (`/api/audit`):** Passes mutable Java `HashMap` references directly into GraalPy via `HostAccess.ALL`, allowing Python to read and mutate JVM heap objects in-place without JSON serialization.
* **Strict Sandbox Isolation:** Enforces `allowAllAccess(false)` by default, blocking unauthorized file-system access, host OS command execution, and network socket creation.
* **Infinite-Loop Watchdog Protection:** Dedicated scheduler monitors execution threads and terminates runaway scripts exceeding the **10-second** threshold.
* **Spring Boot AOT & Native Image Ready:** Configured with `native-maven-plugin` and `NativeRuntimeHintsConfig` (`RuntimeHintsRegistrar`) for Ahead-of-Time reflection and Truffle resource packaging.
* **Interactive Web IDE:** Split-pane React + Monaco Editor UI with real-time latency benchmarking cards (`Polyglot Execution ms` vs. `Mock REST Baseline ms`) and one-click demo scenarios.

## **📝 PolyglotMesh: GraalVM-Multi-Language-Runtime-Sandbox**

<p align="justify">PolyglotMesh is a browser-based coding workspace for authoring and running <strong>Python</strong>, <strong>JavaScript</strong>, <strong>Ruby</strong>, and a restricted <strong>Java</strong> console subset. Python, JavaScript, and Ruby run as GraalVM Polyglot guest languages in a Spring WebFlux backend. Scripts and execution history are stored in MongoDB. The React and Monaco Editor frontend includes project workspaces, multi-file tabs, formatting, saved scripts, execution history, runtime settings, analytics, and light/dark themes. Docker Compose can start the frontend, the main API, MongoDB, and a second backend used for service-call timing comparisons.</p>

## **🖥️ Screenshots**
<p align="center">
  <img src="./frontend/Assets/Dashboard.png" alt="Dashboard.png" width="100%">
</p>

---

<ul>
<li align="justify"><strong>Code workspace:</strong> Monaco Editor, Python/JavaScript/Ruby/Java, file create/rename/delete/format, per-project.</li>
<li align="justify"><strong>Run code:</strong> Execute supported code, inspect errors, and view execution time and available resource metrics.</li>
<li align="justify"><strong>Saved scripts:</strong> Create, open, rename, overwrite, search, and delete reusable scripts.</li>
<li align="justify"><strong>Execution history:</strong> Browse, filter, and delete individual runs or clear history.</li>
<li align="justify"><strong>Runtime insights:</strong> Inspect backend configuration, language availability, analytics, and benchmark measurements.</li>
<li align="justify"><strong>Projects and themes:</strong> Switch between projects and use either dark or light dashboard themes.</li>
<li align="justify"><strong>Execution limits:</strong> Configure timeouts, code sizes, worker concurrency, queue length, and GraalVM limits.</li>
<li align="justify"><strong>Container setup:</strong> Compose runs MongoDB, the API, a benchmark API instance, and the static frontend.</li>
</ul>

## **⚙️ Prerequisites**

<ol>
<li align="justify"><strong>Docker Desktop / Docker Engine</strong> with Docker Compose v2 for the full stack.</li>
<li align="justify"><strong>Java 21 JDK</strong> and <strong>Maven 3.9+</strong> for running the backend outside Docker.</li>
<li align="justify"><strong>Node.js 20+</strong> and npm for running the frontend outside Docker.</li>
<li align="justify"><strong>GraalPy, GraalJS, and GraalRuby</strong> are Maven dependencies and are resolved as part of the backend build.</li>
<li align="justify"><strong>The GraalVM community artifacts</strong> have their own license terms; review them before redistributing a production build.</li>
</ol>

## **🧰 Technology stack**

```text
Frontend           - React 18, TypeScript, Vite               - Dashboard and workspace UI
Editor             - Monaco Editor                            - Multi-language source editing
Backend            - Java 21, Spring Boot 3.4, WebFlux        - Reactive REST API and execution coordination
Guest runtimes     - GraalVM Polyglot 24.2.1,                 - Python, JavaScript, java and Ruby guest execution
Persistence        - MongoDB 7, Spring Data MongoDB           - Saved scripts and execution history
UI data            - TanStack Query, Axios, React Router      - API state, requests, and navigation
Local services     - Docker Compose                           - MongoDB, backend services, and frontend
```

## **🏛️ System Architecture**

![PolyglotMesh Architecture](docs/architecture.svg)

```mermaid
flowchart LR
  USER[User] --> UI[React + Monaco dashboard]
  UI -->|REST JSON| API[Spring WebFlux API]
  API --> SERVICES[Execution, scripts, history, runtime services]
  SERVICES --> POOL[Bounded execution workers and queue]
  POOL --> ROUTER[Language registry]
  ROUTER --> PY[GraalPy guest context]
  ROUTER --> JS[GraalJS guest context]
  ROUTER --> RUBY[GraalRuby guest context]
  ROUTER --> JAVA[Restricted Java console runner]
  SERVICES --> DB[(MongoDB)]
  API -. optional benchmark request .-> BASELINE[Separate backend instance]
```

<p align="justify">Python, JavaScript, and Ruby run in fresh GraalVM contexts with host access, host class lookup, filesystem/network I/O, environment access, native access, and guest-created threads disabled. The Java runner accepts a limited single-file <code>Main</code> console program; it is not a general Java runtime environment.</p>

## **📁 Project structure**

```text
PolyglotMesh-GraalVM-Multi-Language-Runtime-Sandbox/
├── .env                                 # Create locally from .env.example
├── .env.example                         # Compose configuration template (safe to commit)
├── .gitignore                           # Excludes local env, builds, dependencies, and IDE files
├── .vscode/
│   └── settings.json                    # Workspace editor settings
├── docker-compose.yml                   # MongoDB, API, benchmark API, and frontend
├── README.md
```

```text
├── backend/
│   ├── .dockerignore
│   ├── Dockerfile
│   ├── pom.xml                          # Spring Boot and GraalVM dependencies
│   └── src/
│       ├── main/
│       │   ├── java/com/polyglotmesh/
│       │   │   ├── config/              # Runtime and execution configuration
│       │   │   ├── constants/           # Shared execution constants
│       │   │   ├── controller/          # REST controllers
│       │   │   ├── dto/
│       │   │   │   ├── request/         # API request records
│       │   │   │   └── response/        # API response records
│       │   │   ├── entity/              # MongoDB documents
│       │   │   ├── exception/           # API and execution errors
│       │   │   ├── execution/
│       │   │   │   ├── engine/          # GraalVM and Java execution engines
│       │   │   │   ├── model/           # Execution results and resource metrics
│       │   │   │   └── sandbox/         # Bounded guest output and safeguards
│       │   │   ├── mapper/              # Entity-to-response mapping
│       │   │   ├── repository/          # Reactive MongoDB repositories
│       │   │   ├── service/             # Service interfaces
│       │   │   │   └── impl/            # Service implementations
│       │   │   └── PolyglotMeshApplication.java
│       │   └── resources/
│       │       └── application.yml      # Spring configuration and defaults
│       └── test/java/com/polyglotmesh/
│           ├── execution/               # Engine and language registry tests
│           └── validation/              # Request validation tests
```

```text
└── frontend/
    ├── .dockerignore
    ├── Dockerfile
    ├── index.html
    ├── nginx.conf                        # Production static-file server config
    ├── package.json                      # Frontend scripts and dependencies
    ├── package-lock.json
    ├── tsconfig.json
    ├── vite.config.ts
    ├── Assets/
    │   ├── Dashboard.png                 # Dashboard Screenshot
    │   ├── Logo.png                      # Brand logo
    │   └── favicon.png                   # Browser favicon
    ├── public/
    │   └── liquid-glass-art.svg          # Static dashboard artwork
    └── src/
        ├── app/                          # App root, router, and providers
        ├── components/
        │   ├── brand/                    # Shared project branding
        │   ├── layout/                   # Dashboard shell and navigation
        │   ├── toast/                    # Stacked toast notifications
        │   └── AppDialog.tsx             # Shared in-app dialogs
        ├── features/
        │   ├── analytics/pages/          # Runtime analytics screen
        │   ├── executions/pages/         # Execution history screen
        │   ├── ide/
        │   │   ├── components/           # Editor, tabs, console, and execution metrics
        │   │   ├── pages/                # Workspace screen
        │   │   ├── services/             # Project persistence and execution API
        │   │   ├── types/                # Editor and project types
        │   │   └── utils/                # Formatting and file helpers
        │   ├── runtime/
        │   │   ├── components/           # Runtime status UI
        │   │   └── runtimeApi.ts         # Runtime endpoint client
        │   ├── scripts/
        │   │   ├── pages/                # Saved script library
        │   │   ├── services/             # Script API
        │   │   └── utils/                # Script name validation
        │   └── settings/pages/           # Runtime settings screen
        ├── services/api/                 # Shared Axios API client
        ├── styles/                       # Styles grouped by UI responsibility
        ├── test/                         # Frontend test setup
        ├── types/                        # Shared TypeScript types
        ├── main.tsx                      # Application entry point: Initializes React and renders the root component.
        └── vite-env.d.ts                 # Provides Vite client-side type definitions and environment variable typings.
```

## **⚙️ Full Setup Guide: PolyglotMesh Runtime Mode**

<p align="justify">This setup configures PolyglotMesh, a GraalVM-powered multi-language runtime sandbox, to execute applications written in multiple programming languages within a unified environment. GraalVM enables cross-language interoperability and provides a shared execution runtime. The first run requires an internet connection to download Maven, npm, and GraalVM dependencies. Follow the steps below to configure the environment and start the backend and frontend.</p>

```shell
1. git clone <repository-url>             # Clone the repository and navigate to the root folder.
2. cp env.example .env                    # Create .env from env.example and configure required variables.
3. npm install                            # Install frontend dependencies inside the frontend folder.
4. docker compose up -d --build           # Build and start the project from the root folder (ensure Docker Desktop is running).
5. http://localhost:5173                  # Open the frontend dashboard in your browser.
6. http://localhost:8080/actuator/health  # Check backend application health.
```

## **🔥Common Docker Compose commands**

<p align="justify">Run all commands from the repository root. Starting <code>backend</code> and <code>frontend</code> also starts their required <code>mongodb</code> and <code>benchmark</code> dependencies. Use <code>--build</code> when code, dependencies, or configuration changes require rebuilding Docker images; otherwise, use <code>docker compose up -d</code> for normal startup or restarting stopped services. <code>docker compose down</code> removes containers and networks while preserving the <code>mongo-data</code> volume. Use <code>docker compose down -v</code> only when you also want to delete the MongoDB volume and its stored data.</p>

| Situation | Command |
|---|---|
| First-time setup or rebuild after code/dependency changes | `docker compose up -d --build` |
| Equivalent full setup (specific services) | `docker compose up -d --build backend frontend mongodb benchmark` |
| Start or restart all services (without rebuilding)| `docker compose up -d` |
| Start or restart specific services (without rebuilding)| `docker compose up -d backend frontend mongodb benchmark` |
| Stop containers and keep MongoDB data | `docker compose stop` |
| Stop and remove containers and network while keeping MongoDB data | `docker compose down` |
| Stop and remove containers, networks, and volumes (including MongoDB data) | `docker compose down -v` |

## **🔐 Security and Measurement Notes**

<ul>
<li align="justify">Guest contexts restrict host access, I/O, env variables, native access, process creation, guest threads.</li>
<li align="justify">GraalVM restrictions are not an OS-level security boundary. Use containers for untrusted workloads.</li>
<li align="justify">Output, source size & execution time are bounded; Python & JavaScript also enforce statement limits.</li>
<li align="justify">Java supports a limited <code>Main</code> program: console output, conditionals, and selected <code>Math</code> methods.</li>
<li align="justify">CPU and memory metrics represent execution-thread measurements, not total process usage.</li>
<li align="justify">Projects use browser local storage; scripts and execution history are persisted in MongoDB.</li>
<li align="justify">The benchmark service performs internal backend measurements, not production-grade benchmarking.</li>
</ul>

## 🧯 Troubleshooting

<ul>
<li align="justify"><strong>Backend cannot connect to MongoDB:</strong> Check <code>docker compose ps</code> & verify <code>MONGODB</code> credentials</code>.</li>
<li align="justify"><strong>Browser reports a CORS error:</strong> Add the frontend origin to <code>CORS_ALLOWED_ORIGINS</code>.</li>
<li align="justify"><strong>API connection:</strong> Verify port <code>8080</code> & <code>VITE_API_BASE_URL</code> points <code>http://localhost:8080/api/v1</code>.</li>
<li align="justify"><strong>Language unavailable:</strong> Check backend logs & <code>GET /api/v1/runtime</code> for language runner status.</li>
<li align="justify"><strong>Execution times out:</strong> Raise <code>EXECUTION_TIMEOUT_MS</code> for workloads that need more time.
<li align="justify"><strong>Port are occupied:</strong> Update <code>BACKEND</code>, <code>FRONTEND</code>, or <code>MONGODB</code> PORT in root <code>.env</code> and recreate affected services.</li>
</ul>

<div align="center">
  <!-- Light Mode Footer -->
  <a href="https://github.com/G1thub-05#gh-light-mode-only">
    <img
      width="100%"
      src="https://capsule-render.vercel.app/api?type=waving&color=0:00c6ff,48:7048e8,100:9b5de5&height=120&section=footer"
      alt="PolyglotMesh light mode footer"
    />
  </a>

<!-- Dark Mode Footer -->
<a href="https://github.com/G1thub-05#gh-dark-mode-only">
  <img
    width="100%"
    src="https://capsule-render.vercel.app/api?type=waving&color=0:ff512f,50:dd2476,100:ff0000&height=120&section=footer"
    alt="PolyglotMesh dark mode red footer"
  />
</a>
</div>