# PolyglotMesh

PolyglotMesh is a browser coding workspace for running Python and JavaScript guest code inside a Java service through the GraalVM Polyglot API, plus restricted single-file Java console programs.

## Features

- Monaco multi-file editor with Python, JavaScript, and Java tabs.
- GraalPy/GraalJS guest execution through a Spring WebFlux API.
- Captured stdout, stderr, syntax/runtime errors, and measured wall-clock duration.
- Bounded execution workers, bounded queue, request code-size checks, output caps, and GraalVM statement limits.
- Guest contexts with no host class access, filesystem/socket I/O, environment access, native access, or guest-created threads.
- A restricted Java runner for a single `Main` class, primitive/String locals, conditionals, basic `Math`, and `System.out` output.
- Reactive MongoDB script CRUD and execution-history APIs with pagination.
- Backend-reported runtime status, responsive dark IDE, Docker Compose, environment examples.

## Technology

- Java 21, Spring Boot 3.4, Spring WebFlux, Spring Data MongoDB, Bean Validation.
- GraalVM Polyglot API 24.2.1 with GraalPy and GraalJS community artifacts.
- React 18, TypeScript, Vite, Monaco Editor, TanStack Query, Axios, React Router, Lucide.
- MongoDB 7, Docker Compose.

The guest language artifacts are Maven dependencies; the container therefore includes them in the application classpath rather than assuming the base JRE already contains GraalPy or GraalJS. GraalVM documents the same Maven artifact pattern for Polyglot embeddings. See [GraalVM embedding languages](https://www.graalvm.org/jdk21/reference-manual/embed-languages/) and [Polyglot sandboxing](https://www.graalvm.org/jdk21/security-guide/polyglot-sandbox/).

## Architecture

```mermaid
flowchart LR
  UI[React + Monaco] -->|REST JSON| API[Spring WebFlux Controllers]
  API --> SVC[Services]
  SVC --> EXEC[Bounded guest executor]
  EXEC --> ENGINE[GraalVM Polyglot Context]
  ENGINE --> PY[GraalPy]
  ENGINE --> JS[GraalJS]
  SVC --> MONGO[(MongoDB)]
```

Backend packages follow controller → service → repository, with request/response DTOs, entity mapping, exception advice, an extensible language registry, and a dedicated execution engine/sandbox package. The frontend is organized by feature (`ide`, `scripts`, `executions`, `analytics`, and `runtime`) with reusable layout and editor components.

## Prerequisites

- Java 21 for local backend development; Maven 3.9+.
- Node.js 20+ and npm.
- MongoDB 7+ locally, or Docker Desktop / Docker Engine with Compose.
- For the default `-community` GraalPy/GraalJS Maven artifacts, check the GraalVM artifact license and redistribution terms before production distribution.

## Configure environment

Copy the root `.env.example` to `.env` and change the default MongoDB password. Compose reads root `.env` automatically. `.env` files are ignored by Git.

For local backend runs, start the Compose MongoDB service with `docker compose up -d mongodb`. The default local MongoDB URI is configured in `application.yml`; if you changed the MongoDB credentials in `.env`, provide the matching `MONGODB_URI` to the backend shell. Spring Boot does not load `.env` automatically. Example PowerShell:

```powershell
$env:MONGODB_URI = 'mongodb://localhost:27017/polyglotmesh'
$env:EXECUTION_TIMEOUT_MS = '15000'
$env:MAX_CODE_SIZE = '50000'
$env:MAX_OUTPUT_SIZE = '65536'
$env:MAX_CONCURRENT_EXECUTIONS = '4'
```

The backend config is in `backend/src/main/resources/application.yml`; settings have defaults except `MONGODB_URI`, which is required so a missing database configuration fails clearly at startup.

## Run locally

1. Start the local MongoDB container with `docker compose up -d mongodb` (the Compose file publishes it on `localhost:27017`).
2. Use Java 21 for the local backend. On Windows PowerShell, select the installed Java 21 before starting Maven:

```powershell
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-21.0.11'
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
```

3. In `backend`, run `mvn spring-boot:run`. The default local MongoDB URI is configured; set `MONGODB_URI` only if you changed the MongoDB credentials.
4. In `frontend`, copy `.env.example` to `.env`, then run `npm install` and `npm run dev`.
5. Open `http://localhost:5173`.

Use the default `pricing.py` tab and select **Run code**. The editor submits source to `/api/v1/executions`; output and the stored execution record return from the backend.

## Docker Compose

```shell
docker compose up --build
```

The frontend is served at `http://localhost:5173`, the backend at `http://localhost:8080`, and MongoDB uses a persistent named volume. Compose waits for MongoDB and the backend health check before starting dependents. Override ports and execution settings in root `.env`.

## REST API

All API routes use `/api/v1`.

| Method | Route | Description |
|---|---|---|
| POST | `/executions` | Execute Python or JavaScript and persist the result |
| GET | `/executions?page=0&size=20` | Paginated execution history |
| GET | `/executions/{id}` | Retrieve one execution |
| POST | `/scripts` | Create a saved script |
| GET | `/scripts?page=0&size=20` | Paginated scripts |
| GET | `/scripts/{id}` | Retrieve one script |
| PUT | `/scripts/{id}` | Update a script |
| DELETE | `/scripts/{id}` | Delete a script |
| GET | `/runtime` | Runtime, language availability, and configured limits |

Execution request example:

```json
{"language":"python","code":"print('Hello PolyglotMesh')"}
```

Response includes `executionId`, `language`, `status`, `stdout`, `stderr`, `executionTimeMs`, `errorMessage`, and `createdAt`. Errors use a consistent JSON body with timestamp, HTTP status, message, request path, and optional validation errors. Unsupported languages and invalid source inputs return 400; missing resources return 404; guest failures are represented as execution responses with `ERROR` status.

## Tests and builds

Backend: `cd backend; mvn test`

Frontend: `cd frontend; npm install; npm test; npm run build`

The backend tests cover language registration and real GraalJS execution/output, host visibility, and guest errors. Frontend tests cover console output and loading. Mongo CRUD/controller integration tests and full React workflow coverage remain to be expanded before a formal production release.

## Security and limitations

- Python and JavaScript guest code run in fresh contexts with host access, class lookup, filesystem/socket I/O, environment access, native access, and guest-created threads disabled. Output is capped and GraalVM statement limits plus request timeouts are applied.
- Java source is limited to a validated `Main` console program and runs in a separate JVM with a heap cap, timeout, and output cap. It is not a general-purpose Java host/API runner.
- This Community Edition setup is a same-process context restriction. It is not an absolute boundary against arbitrary malicious multi-tenant code. A timed-out task can be cancelled through context close, but production systems accepting hostile code should run each execution in an external OS/container/VM isolation boundary and impose cgroup CPU and memory limits, network policy, quotas, and process supervision. Configure Docker resource limits in deployment orchestration.
- GraalVM's deeper isolated/untrusted sandbox policies are not available in Community Edition. CPU time and per-guest heap are not reported by this application; the UI labels them unavailable rather than displaying estimates.
- Execution history stores capped stdout/stderr. Script and history listing APIs are paginated; current version uses repository-order paging rather than explicit sortable cursors.
- The Java runner accepts a restricted single-file console subset. Imports, file/network access, object creation, extra methods, and loops are rejected.
- The Java subset is a development convenience, not an OS/container security boundary for hostile code.
- Native Image compilation and benchmark comparison are not implemented. Performance cards only show actual wall-clock run durations.
- Authentication, tenant isolation, per-user quotas, script versioning, and execution cleanup/retention need deployment-specific implementation before exposing this service publicly.

## Troubleshooting

- **Backend exits at startup:** verify `MONGODB_URI` is set and MongoDB is reachable.
- **Python/JavaScript is unavailable:** check Maven dependency resolution and `/api/v1/runtime` for each language's installed status.
- **Compose cannot build:** ensure Docker has network access to Maven Central and npm registry and enough memory for the Graal language runtimes.
- **Run reports capacity full:** lower client concurrency or raise `MAX_CONCURRENT_EXECUTIONS` and `MAX_EXECUTION_QUEUE_SIZE` after sizing the host.
- **Execution times out:** increase `EXECUTION_TIMEOUT_MS` for trusted workloads; do not treat a larger timeout as an isolation control.
