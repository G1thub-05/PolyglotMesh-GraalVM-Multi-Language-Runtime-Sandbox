import { useState } from 'react'
import Editor from '@monaco-editor/react'
import {
  Code2,
  Folder,
  History,
  Settings,
  Play,
  Square,
  Save,
  Sun,
  Moon,
  Terminal,
  Plus,
  ChevronDown,
  Activity,
  Clock,
  Cpu,
  HardDrive,
  Search,
  FileCode,
} from 'lucide-react'
import './App.css'

type Language = 'python' | 'javascript' | 'java'

const sampleCode: Record<Language, string> = {
  python: `# Welcome to PolyglotMesh
print("Hello, World!")

name = "PolyglotMesh"
print("Welcome to", name)
`,
  javascript: `// Welcome to PolyglotMesh
console.log("Hello, World!");

const name = "PolyglotMesh";
console.log("Welcome to", name);
`,
  java: `// Welcome to PolyglotMesh
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, World!");
    }
}
`,
}

function App() {
  const [language, setLanguage] = useState<Language>('python')
  const [code, setCode] = useState(sampleCode.python)
  const [output, setOutput] = useState('Your program output will appear here.')
  const [activeNav, setActiveNav] = useState('Workspace')
  const [darkMode, setDarkMode] = useState(true)
  const [status, setStatus] = useState('Ready')

  const changeLanguage = (newLanguage: Language) => {
    setLanguage(newLanguage)
    setCode(sampleCode[newLanguage])
    setOutput('Language changed. Click Run when the backend is connected.')
    setStatus('Ready')
  }

  const handleRun = () => {
    setStatus('Backend not connected')
    setOutput(
      'The editor is ready, but code execution is not connected yet.\\n\\nNext: We will connect this Run button to the Spring Boot + GraalVM API.'
    )
  }

  const handleStop = () => {
    setOutput('There is no active execution to stop. Backend integration is pending.')
    setStatus('Ready')
  }

  const handleClear = () => {
    setOutput('')
    setStatus('Ready')
  }

  return (
    <div className={`studio ${darkMode ? 'dark' : 'light'}`}>
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Code2 size={23} />
          </div>
          <div>
            <h2>PolyglotMesh</h2>
            <span>RUNTIME STUDIO</span>
          </div>
        </div>

        <div className="sidebar-section">
          <p className="section-label">WORKSPACE</p>

          <button
            className={`nav-item ${activeNav === 'Workspace' ? 'active' : ''}`}
            onClick={() => setActiveNav('Workspace')}
          >
            <Code2 size={18} /> Workspace
          </button>

          <button
            className={`nav-item ${activeNav === 'Explorer' ? 'active' : ''}`}
            onClick={() => setActiveNav('Explorer')}
          >
            <Folder size={18} /> Explorer
          </button>

          <button
            className={`nav-item ${activeNav === 'History' ? 'active' : ''}`}
            onClick={() => setActiveNav('History')}
          >
            <History size={18} /> Execution History
          </button>
        </div>

        <div className="sidebar-section">
          <p className="section-label">PREFERENCES</p>

          <button
            className={`nav-item ${activeNav === 'Settings' ? 'active' : ''}`}
            onClick={() => setActiveNav('Settings')}
          >
            <Settings size={18} /> Settings
          </button>
        </div>

        <div className="sidebar-bottom">
          <div className="connection-status">
            <span className="status-dot" />
            <span>Frontend Online</span>
          </div>
          <p>PolyglotMesh v1.0.0</p>
        </div>
      </aside>

      {/* Main workspace */}
      <main className="main-area">
        <header className="topbar">
          <div>
            <span className="breadcrumb">Projects</span>
            <span className="breadcrumb-separator">/</span>
            <strong>{activeNav}</strong>
          </div>

          <div className="topbar-actions">
            <button
              className="icon-button"
              title="Change theme"
              onClick={() => setDarkMode(!darkMode)}
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <div className="user-profile">
              <div className="avatar">P</div>
              <span>Developer</span>
            </div>
          </div>
        </header>

        <div className="workspace-content">
          <div className="page-heading">
            <div>
              <h1>Runtime Workspace</h1>
              <p>Write, run and monitor your polyglot programs.</p>
            </div>

            <button className="save-button" onClick={() => setOutput('Save feature will be connected to the backend in a later step.')}>
              <Save size={16} /> Save Script
            </button>
          </div>

          <div className="editor-layout">
            {/* Editor section */}
            <section className="editor-section">
              <div className="editor-toolbar">
                <div className="language-tabs">
                  <button
                    className={language === 'python' ? 'selected' : ''}
                    onClick={() => changeLanguage('python')}
                  >
                    Python
                  </button>
                  <button
                    className={language === 'javascript' ? 'selected' : ''}
                    onClick={() => changeLanguage('javascript')}
                  >
                    JavaScript
                  </button>
                  <button
                    className={language === 'java' ? 'selected' : ''}
                    onClick={() => changeLanguage('java')}
                  >
                    Java
                  </button>
                </div>

                <span className="file-name">
                  <FileCode size={15} /> main.{language === 'javascript' ? 'js' : language === 'python' ? 'py' : 'java'}
                </span>
              </div>

              <div className="editor-container">
                <Editor
                  height="100%"
                  language={language}
                  value={code}
                  onChange={(value) => setCode(value ?? '')}
                  theme={darkMode ? 'vs-dark' : 'light'}
                  options={{
                    fontSize: 14,
                    minimap: { enabled: false },
                    automaticLayout: true,
                    scrollBeyondLastLine: false,
                    padding: { top: 18 },
                    wordWrap: 'on',
                    tabSize: 4,
                  }}
                />
              </div>

              <div className="run-toolbar">
                <div className="run-actions">
                  <button className="run-button" onClick={handleRun}>
                    <Play size={16} fill="currentColor" /> Run Code
                  </button>
                  <button className="stop-button" onClick={handleStop}>
                    <Square size={15} /> Stop
                  </button>
                </div>

                <span className="editor-status">
                  <span className="status-dot" /> {status}
                </span>
              </div>

              {/* Console */}
              <div className="console-panel">
                <div className="console-heading">
                  <div>
                    <Terminal size={17} />
                    <strong>Output Console</strong>
                  </div>
                  <button onClick={handleClear}>Clear output</button>
                </div>

                <pre className="console-output">{output}</pre>
              </div>
            </section>

            {/* Runtime panel */}
            <aside className="runtime-panel">
              <div className="panel-heading">
                <Activity size={18} />
                <h3>Runtime Overview</h3>
              </div>

              <div className="runtime-status-card">
                <span className="section-label">RUNTIME STATUS</span>
                <div className="runtime-status-value">
                  <span className="status-dot" />
                  Ready
                </div>
                <p>Waiting for program execution</p>
              </div>

              <div className="metric-card">
                <div className="metric-title">
                  <Clock size={17} /> Execution Time
                </div>
                <strong>—</strong>
                <span>Milliseconds</span>
              </div>

              <div className="metric-card">
                <div className="metric-title">
                  <Cpu size={17} /> CPU Usage
                </div>
                <strong>—</strong>
                <span>Waiting for runtime data</span>
              </div>

              <div className="metric-card">
                <div className="metric-title">
                  <HardDrive size={17} /> Memory Usage
                </div>
                <strong>—</strong>
                <span>Waiting for runtime data</span>
              </div>

              <div className="environment-card">
                <h4>Environment</h4>
                <div><span>Language</span><strong>{language}</strong></div>
                <div><span>Engine</span><strong>GraalVM</strong></div>
                <div><span>Host Access</span><strong>Disabled</strong></div>
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  )
}

export default App