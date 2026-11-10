# 🚀 PolyglotMesh – GraalVM Multi-Language Runtime Sandbox

**PolyglotMesh** is a multi-language code execution platform designed to execute Python, JavaScript, and Java code within a unified Java runtime environment using **GraalVM Polyglot Engine**.

Built with Java, Spring Boot 3, React, and GraalVM, the platform aims to provide a browser-based coding environment where developers can write, execute, and test code across multiple programming languages without deploying separate microservices for each language.

---

## 🎯 Project Objectives

- Execute multiple programming languages within a unified runtime.
- Reduce inter-service communication overhead.
- Provide isolated execution contexts for user-submitted code.
- Manage execution time and resource consumption.
- Provide a browser-based IDE for writing and executing code.
- Expose execution capabilities through REST APIs.

## ✨ Planned Features

- **Multi-Language Execution:** Execute Python, JavaScript, and Java using GraalVM.
- **Polyglot Engine:** Integrate GraalVM and Truffle for multi-language execution.
- **Execution Sandbox:** Configure restricted execution environments for user-submitted code.
- **Resource Management:** Implement execution timeouts and resource controls.
- **REST API:** Provide endpoints for submitting code and retrieving execution results.
- **Web-Based IDE:** Build a multi-tab coding interface using React and Monaco Editor.
- **Execution Results:** Display program output, errors, and execution status.

## 🛠️ Technology Stack

| Component | Technology |
|---|---|
| Backend | Java |
| Backend Framework | Spring Boot 3 |
| Polyglot Runtime | GraalVM |
| Language Implementation Framework | Truffle |
| Frontend | React.js |
| Code Editor | Monaco Editor |
| API Communication | REST API |
| Build Tool | Maven |
| Version Control | Git & GitHub |

## 🏗️ High-Level Architecture

```text
                 React Frontend
                       |
                       |
              Monaco Code Editor
                       |
                       |
                 REST API
                       |
                       |
              Spring Boot Backend
                       |
                       |
               Execution Service
                       |
                       |
              GraalVM Polyglot
                       |
             +---------+---------+
             |         |         |
           Python  JavaScript   Java
             |         |         |
             +---------+---------+
                       |
                Execution Output
                       |
                 React Frontend
```

## 📂 Project Structure

```text
PolyglotMesh/
│
├── backend/
│   ├── src/
│   ├── pom.xml
│   └── README.md
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── docs/
│   └── architecture.md
│
└── README.md
```

## ⚙️ Getting Started

### Prerequisites

Install the following tools before starting development:

- Java (GraalVM JDK compatible with your selected Spring Boot version)
- Maven
- Node.js and npm
- Git

### Clone Repository

```bash
git clone https://github.com/YOUR_USERNAME/PolyglotMesh.git

cd PolyglotMesh
```

### Backend Setup

```bash
cd backend

mvn clean install

mvn spring-boot:run
```

### Frontend Setup

```bash
cd frontend

npm install

npm run dev
```

*Note: Backend and frontend setup commands assume the corresponding projects have been created.*

## 🔒 Security Considerations

Executing user-submitted code introduces security risks. The project will consider:

- Restricted host access.
- Controlled filesystem access.
- Execution timeouts.
- CPU and memory limits.
- Restricted network access.
- Process or container-level isolation for untrusted workloads.

## 🗺️ Development Roadmap

- [ ] Initialize Spring Boot 3 backend.
- [ ] Configure GraalVM Polyglot dependencies.
- [ ] Implement Python code execution.
- [ ] Implement JavaScript code execution.
- [ ] Integrate Java execution.
- [ ] Develop execution management service.
- [ ] Implement execution timeout and resource controls.
- [ ] Create REST API endpoints.
- [ ] Initialize React frontend.
- [ ] Integrate Monaco Editor.
- [ ] Build multi-tab code editor.
- [ ] Integrate frontend with backend.
- [ ] Implement secure execution isolation.

## 📌 Project Status

**Currently in Initial Development Phase.**

The architecture, technology stack, and development roadmap are being established. Core execution capabilities and frontend components are planned for upcoming development.

## 🤝 Contribution

Contributions, suggestions, and feedback are welcome as the project evolves.

## 📄 License

License information will be added as the project develops.
