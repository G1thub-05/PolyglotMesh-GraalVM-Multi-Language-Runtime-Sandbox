
import { useState } from 'react'
import Editor from '@monaco-editor/react'
import {
  Code2, Folder, History, Settings, Play, Square, Save,
  Sun, Moon, Terminal, Activity, Clock, Cpu, HardDrive,
  FileCode, ChevronDown, Search, Plus, LayoutDashboard,
  Zap, PanelLeftClose, Bell, CircleHelp, Sparkles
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
    setOutput('Language changed. Your editor is ready.')
    setStatus('Ready')
  }

  const handleRun = () => {
    setStatus('Backend not connected')
    setOutput(
      'The editor is ready, but code execution is not connected yet.\n\nNext: Connect this Run button to the Spring Boot + GraalVM API.'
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
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"><Code2 size={24} /></div>
          <div className="brand-copy">
            <h2>Polyglot<span>Mesh</span></h2>
            <p>RUNTIME STUDIO</p>
          </div>
          <button className="sidebar-collapse" title="Workspace menu">
            <PanelLeftClose size={17} />
          </button>
        </div>

        <div className="workspace-switcher">
          <div className="workspace-avatar"><LayoutDashboard size={18} /></div>
          <div className="workspace-copy">
            <strong>My Workspace</strong>
            <span>Personal environment</span>
          </div>
          <ChevronDown size={16} />
        </div>

        <div className="sidebar-section">
          <p className="section-label">DEVELOPMENT</p>
          {[
            { name: 'Workspace', icon: Code2 },
            { name: 'Explorer', icon: Folder },
            { name: 'History', icon: History },
          ].map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${activeNav === name ? 'active' : ''}`}
              onClick={() => setActiveNav(name)}
            >
              <Icon size={18} />
              <span>{name === 'History' ? 'Execution History' : name}</span>
              {name === 'Workspace' && <span className="nav-indicator" />}
            </button>
          ))}
        </div>

        <div className="sidebar-section">
          <p className="section-label">PREFERENCES</p>
          <button
            className={`nav-item ${activeNav === 'Settings' ? 'active' : ''}`}
            onClick={() => setActiveNav('Settings')}
          >
            <Settings size={18} /><span>Settings</span>
          </button>
        </div>

        <div className="sidebar-promo">
          <div className="promo-icon"><Sparkles size={17} /></div>
          <strong>Build without limits</strong>
          <p>Your polyglot coding environment, all in one place.</p>
          <span>POWERED BY GRAALVM</span>
        </div>

        <div className="sidebar-bottom">
          <div className="connection-status">
            <span className="status-dot" />
            <span>Frontend Online</span>
          </div>
          <div className="sidebar-version">
            <span>PolyglotMesh</span><span>v1.0.0</span>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs">
            <span>Projects</span>
            <span className="breadcrumb-slash">/</span>
            <strong>{activeNav}</strong>
          </div>
          <div className="topbar-actions">
            <span className="topbar-environment"><span className="status-dot" /> Development</span>
            <button className="icon-button" title="Help"><CircleHelp size={18} /></button>
            <button className="icon-button" title="Notifications"><Bell size={18} /></button>
            <button className="icon-button theme-button" title="Change theme" onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="user-profile">
              <div className="avatar">P</div>
              <div className="user-copy"><strong>Developer</strong><span>Workspace Admin</span></div>
              <ChevronDown size={15} />
            </div>
          </div>
        </header>

        <div className="workspace-content">
          <div className="welcome-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-line" /> YOUR DEVELOPMENT SPACE</div>
              <h1>Runtime <span>Workspace</span></h1>
              <p>Write, execute and monitor your polyglot programs.</p>
            </div>
            <button className="save-button" onClick={() => setOutput('Save feature will be connected to the backend in a later step.')}>
              <Save size={16} /> Save Script
            </button>
          </div>

          <div className="quick-stats">
            <div className="quick-stat">
              <div className="quick-stat-icon purple"><Code2 size={18} /></div>
              <div><span>ACTIVE LANGUAGE</span><strong>{language === 'javascript' ? 'JavaScript' : language === 'python' ? 'Python' : 'Java'}</strong></div>
            </div>
            <div className="quick-stat">
              <div className="quick-stat-icon blue"><Zap size={18} /></div>
              <div><span>RUNTIME ENGINE</span><strong>GraalVM</strong></div>
            </div>
            <div className="quick-stat">
              <div className="quick-stat-icon green"><Activity size={18} /></div>
              <div><span>WORKSPACE STATUS</span><strong>Ready to code</strong></div>
            </div>
          </div>

          <div className="editor-layout">
            <section className="editor-section">
              <div className="editor-toolbar">
                <div className="editor-toolbar-left">
                  <div className="window-dots"><i /><i /><i /></div>
                  <div className="language-tabs">
                    {(['python', 'javascript', 'java'] as Language[]).map((lang) => (
                      <button
                        key={lang}
                        className={language === lang ? `selected ${lang}` : ''}
                        onClick={() => changeLanguage(lang)}
                      >
                        <span className={`language-dot ${lang}`} />
                        {lang === 'javascript' ? 'JavaScript' : lang === 'python' ? 'Python' : 'Java'}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="file-name"><FileCode size={15} /> main.{language === 'javascript' ? 'js' : language === 'python' ? 'py' : 'java'}</div>
              </div>

              <div className="editor-subtoolbar">
                <div className="file-breadcrumb"><Folder size={14} /> src <span>/</span> <FileCode size={14} /> main.{language === 'javascript' ? 'js' : language === 'python' ? 'py' : 'java'}</div>
                <div className="editor-tools"><span>UTF-8</span><span>Spaces: 4</span><span>Ln 1, Col 1</span></div>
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
                    minimap: { enabled: true },
                    automaticLayout: true,
                    scrollBeyondLastLine: false,
                    padding: { top: 20, bottom: 16 },
                    wordWrap: 'on',
                    tabSize: 4,
                    lineNumbers: 'on',
                    roundedSelection: true,
                    cursorBlinking: 'smooth',
                    smoothScrolling: true,
                    fontFamily: "'JetBrains Mono', Consolas, monospace",
                  }}
                />
              </div>

              <div className="run-toolbar">
                <div className="run-actions">
                  <button className="run-button" onClick={handleRun}><Play size={15} fill="currentColor" /> Run Code</button>
                  <button className="stop-button" onClick={handleStop}><Square size={14} /> Stop</button>
                </div>
                <div className="editor-status"><span className="status-dot" /> {status}</div>
              </div>

              <div className="console-panel">
                <div className="console-heading">
                  <div className="console-title"><Terminal size={17} /><strong>Terminal</strong><span className="console-tag">OUTPUT</span></div>
                  <button onClick={handleClear}>Clear console</button>
                </div>
                <div className="console-body">
                  <div className="console-prompt"><span>➜</span> polyglotmesh <span className="prompt-path">~</span></div>
                  <pre className="console-output">{output}</pre>
                </div>
              </div>
            </section>

            <aside className="runtime-panel">
              <div className="panel-heading">
                <div className="panel-heading-icon"><Activity size={17} /></div>
                <div><h3>Runtime Overview</h3><p>Live environment metrics</p></div>
              </div>

              <div className="runtime-status-card">
                <div className="status-card-top"><span>RUNTIME STATUS</span><span className="live-label">● LIVE</span></div>
                <div className="runtime-status-value"><span className="status-dot" /> Ready</div>
                <p>Waiting for program execution</p>
              </div>

              <div className="metric-card">
                <div className="metric-top"><div className="metric-icon purple"><Clock size={17} /></div><span>EXECUTION TIME</span></div>
                <strong>— <small>ms</small></strong>
                <div className="metric-foot">No execution data yet</div>
              </div>
              <div className="metric-card">
                <div className="metric-top"><div className="metric-icon blue"><Cpu size={17} /></div><span>CPU USAGE</span></div>
                <strong>— <small>%</small></strong>
                <div className="metric-foot">Waiting for runtime data</div>
              </div>
              <div className="metric-card">
                <div className="metric-top"><div className="metric-icon green"><HardDrive size={17} /></div><span>MEMORY USAGE</span></div>
                <strong>— <small>MB</small></strong>
                <div className="metric-foot">Waiting for runtime data</div>
              </div>

              <div className="environment-card">
                <div className="environment-title"><h4>Environment</h4><span className="env-badge">SECURE</span></div>
                <div><span>Language</span><strong>{language}</strong></div>
                <div><span>Engine</span><strong>GraalVM</strong></div>
                <div><span>Host Access</span><strong className="disabled-label">Disabled</strong></div>
              </div>
              <div className="runtime-note"><Zap size={15} /><span>Sandbox isolation is enabled for secure execution.</span></div>
            </aside>
          </div>

          <footer className="workspace-footer">
            <span>PolyglotMesh Runtime Studio</span>
            <span><span className="status-dot" /> All changes are local</span>
          </footer>
        </div>
      </main>
    </div>
  )
}

export default App
