# PolyglotMesh — GraalVM Multi-Language Runtime Sandbox

**PolyglotMesh** is a high-performance, in-process polyglot execution sandbox built with **Spring Boot (WebFlux)**, **GraalVM Polyglot SDK**, and **React (Monaco Editor)**. It enables secure execution of **Python (GraalPy)** and **JavaScript (GraalJS)** guest scripts directly inside a host **JVM** process—eliminating traditional microservice HTTP/JSON serialization overhead while enforcing strict OS-level sandboxing.

---

## Core Architecture & Key Features

* **Pre-Warmed Shared GraalVM Engine:** Uses a singleton `@PostConstruct` `Engine` instance across lightweight `Context` executions to eliminate cold-start initialization delays.
* **Zero-Serialization Shared Memory (`/api/audit`):** Passes mutable Java `HashMap` references directly into GraalPy via `HostAccess.ALL`, allowing Python to read and mutate JVM heap objects in-place without JSON serialization.
* **Strict Sandbox Isolation:** Enforces `allowAllAccess(false)` by default, blocking unauthorized file-system access, host OS command execution, and network socket creation.
* **Infinite-Loop Watchdog Protection:** Dedicated scheduler monitors execution threads and terminates runaway scripts exceeding the **10-second** threshold.
* **Spring Boot AOT & Native Image Ready:** Configured with `native-maven-plugin` and `NativeRuntimeHintsConfig` (`RuntimeHintsRegistrar`) for Ahead-of-Time reflection and Truffle resource packaging.
* **Interactive Web IDE:** Split-pane React + Monaco Editor UI with real-time latency benchmarking cards (`Polyglot Execution ms` vs. `Mock REST Baseline ms`) and one-click demo scenarios.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Backend Framework** | Java 17, Spring Boot 3.2.5 (Spring WebFlux / Netty) |
| **Polyglot Runtime** | GraalVM Polyglot SDK 23.1.2 (`polyglot`, `python`, `js`) |
| **Frontend IDE** | React 18, Vite, `@monaco-editor/react` |
| **Testing & AOT** | JUnit 5, `WebTestClient`, Spring AOT (`RuntimeHintsRegistrar`) |

---

## Project Structure

```text
PolyglotMesh-GraalVM-Multi-Language-Runtime-Sandbox/
+-- backend/
¦   +-- pom.xml
¦   +-- src/
¦       +-- main/java/com/infotact/polyglotmesh/
¦       ¦   +-- Main.java
¦       ¦   +-- config/NativeRuntimeHintsConfig.java
¦       ¦   +-- controller/ExecutionController.java
¦       ¦   +-- dto/{CodeRequest.java, CodeResponse.java}
¦       ¦   +-- service/PolyglotExecutionService.java
¦       +-- test/java/com/infotact/polyglotmesh/
¦           +-- ExecutionControllerTest.java
+-- frontend/
    +-- package.json
    +-- src/
        +-- App.jsx
        +-- main.jsx
```

---

## Setup & Running Locally

### 1. Start the Spring WebFlux Backend
```bash
cd backend
mvn spring-boot:run
```
*Server starts on `http://localhost:8080`.*

### 2. Start the React Monaco IDE Frontend
```bash
cd frontend
npm install
npm run dev
```
*UI runs on `http://localhost:5173`.*

### 3. Run Integration Tests & AOT Build
```bash
cd backend
mvn test
mvn clean compile spring-boot:process-aot package -DskipTests
```

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/execute` | Executes sandboxed `python` or `js` code and returns stdout, errors, and `executionTimeMs`. |
| `GET` | `/api/audit` | Benchmarks zero-serialization Java-to-Python `HashMap` mutation inside shared JVM memory. |
| `GET` | `/api/health` | Returns service health status, active JVM version, and supported guest languages. |

---

## Author
**Gulab Parmar** (`Member-B/Gulab`) — Associate L1 Java Development Intern, Infotact Solutions

---

## PowerShell Automation Scripts

* **One-Click Local Launcher (`.\run-demo.ps1`):** Starts both the Spring Boot WebFlux backend (port `8080`) and the React Vite frontend (port `5173`) in dedicated terminal windows.
* **End-to-End API Smoke Test (`.\smoke-test.ps1`):** Validates `/api/health`, `/api/execute` (Python), and `/api/audit` against a running backend instance.
