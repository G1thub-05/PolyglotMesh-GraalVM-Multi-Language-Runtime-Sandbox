<div align="center">

<!-- Light mode banner -->
<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:00c6ff,48:7048e8,100:9b5de5&height=250&section=header&text=PolyglotMesh&fontSize=58&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Write%20%7C%20Format%20%7C%20Run%20%7C%20Measure&descAlignY=60&descSize=18#gh-light-mode-only" alt="PolyglotMesh banner for light mode" />

<!-- Dark mode banner -->
<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&color=0:15132b,48:5429b5,100:13a58b&height=250&section=header&text=PolyglotMesh&fontSize=58&fontColor=ffffff&animation=fadeIn&fontAlignY=38&desc=Write%20%7C%20Format%20%7C%20Run%20%7C%20Measure&descAlignY=60&descSize=18#gh-dark-mode-only" alt="PolyglotMesh banner for dark mode" />

[![Java 21](https://img.shields.io/badge/Java-21-ED8B00?logo=openjdk&logoColor=white)](https://openjdk.org/projects/jdk/21/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.4-6DB33F?logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white)](https://www.mongodb.com/)

</div>

## **🧩 Project overview: PolyglotMesh - GraalVM-Multi-Language-Runtime-Sandbox**

<p align="justify">PolyglotMesh is a browser-based coding workspace for authoring and running <strong>Python</strong>, <strong>JavaScript</strong>, and a restricted <strong>Java</strong> console subset. Python and JavaScript run as GraalVM Polyglot guest languages in a Spring WebFlux backend. Scripts and execution history are stored in MongoDB. The React and Monaco Editor frontend includes project workspaces, multi-file tabs, formatting, saved scripts, execution history, runtime settings, analytics, and light/dark themes. Docker Compose can start the frontend, the main API, MongoDB, and a second backend used for service-call timing comparisons.</p>


## **✨ Features**

<ul>
<li align="justify"><strong>Code workspace:</strong> Monaco Editor, Python/JavaScript/Java tabs, file create/rename/delete, per-project workspace state, and formatting.</li>
<li align="justify"><strong>Run code:</strong> Execute supported code, inspect stdout/stderr and errors, and view execution time and available resource metrics.</li>
<li align="justify"><strong>Saved scripts:</strong> Create, open, rename, overwrite, search, and delete reusable scripts.</li>
<li align="justify"><strong>Execution history:</strong> Browse, filter, and delete individual runs or clear history.</li>
<li align="justify"><strong>Runtime insights:</strong> Inspect backend configuration, language availability, analytics, and benchmark measurements.</li>
<li align="justify"><strong>Projects and themes:</strong> Switch between projects and use either dark or light dashboard themes.</li>
<li align="justify"><strong>Execution limits:</strong> Configure timeouts, code/output sizes, worker concurrency, queue length, and GraalVM statement limits.</li>
<li align="justify"><strong>Container setup:</strong> Compose runs MongoDB, the API, a benchmark API instance, and the static frontend.</li>
</ul>