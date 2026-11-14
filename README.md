<div align="center">

<!-- Light Mode Header -->
<a href="https://github.com/G1thub-05#gh-light-mode-only">
  <img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:00c6ff,50:0072ff,100:8e2de2&height=260&section=header&text=PolyglotMesh&fontSize=35&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Write%20%7C%20Format%20%7C%20Run%20%7C%20Measure&descAlignY=58&descSize=18" alt="PolyglotMesh banner for light mode"/>
</a>

<!-- Dark Mode Header -->
<a href="https://github.com/G1thub-05#gh-dark-mode-only">
  <img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:ff512f,50:dd2476,100:ff0000&height=260&section=header&text=PolyglotMesh&fontSize=35&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Write%20%7C%20Format%20%7C%20Run%20%7C%20Measure&descAlignY=58&descSize=18" alt="PolyglotMesh banner for light mode"/>
</a>

[![Java 21](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)](https://openjdk.org/projects/jdk/21/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4-6DB33F?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)

</div>

## **📝 PolyglotMesh: GraalVM-Multi-Language-Runtime-Sandbox**

<p align="justify">PolyglotMesh is a browser-based coding workspace for authoring and running <strong>Python</strong>, <strong>JavaScript</strong>, <strong>Ruby</strong>, and a restricted <strong>Java</strong> console subset. Python, JavaScript, and Ruby run as GraalVM Polyglot guest languages in a Spring WebFlux backend. Scripts and execution history are stored in MongoDB. The React and Monaco Editor frontend includes project workspaces, multi-file tabs, formatting, saved scripts, execution history, runtime settings, analytics, and light/dark themes. Docker Compose can start the frontend, the main API, MongoDB, and a second backend used for service-call timing comparisons.</p>


## **✨ Features**

<ul>
<li align="justify"><strong>Code workspace:</strong> Monaco Editor, Python/JavaScript/Ruby/Java tabs, file create/rename/delete/format, per-project.</li>
<li align="justify"><strong>Run code:</strong> Execute supported code, inspect errors, and view execution time and available resource metrics.</li>
<li align="justify"><strong>Saved scripts:</strong> Create, open, rename, overwrite, search, and delete reusable scripts.</li>
<li align="justify"><strong>Execution history:</strong> Browse, filter, and delete individual runs or clear history.</li>
<li align="justify"><strong>Runtime insights:</strong> Inspect backend configuration, language availability, analytics, and benchmark measurements.</li>
<li align="justify"><strong>Projects and themes:</strong> Switch between projects and use either dark or light dashboard themes.</li>
<li align="justify"><strong>Execution limits:</strong> Configure timeouts, code sizes, worker concurrency, queue length, and GraalVM limits.</li>
<li align="justify"><strong>Container setup:</strong> Compose runs MongoDB, the API, a benchmark API instance, and the static frontend.</li>
</ul>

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

## **🏛️ Architecture**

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