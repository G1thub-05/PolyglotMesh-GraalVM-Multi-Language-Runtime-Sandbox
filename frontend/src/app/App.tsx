import { useState } from 'react'
import Editor from '@monaco-editor/react'
import {
  Code2, Folder, History, Settings, Play, Square, Save,
  Sun, Moon, Terminal, Activity, Clock, Cpu, HardDrive,
  FileCode, ChevronDown, LayoutDashboard,
  Download, Copy, RotateCcw, Check, Trash2
} from 'lucide-react'
import './App.css'

type Language = 'python' | 'javascript' | 'java'

const files: Record<Language, string> = {
  python: 'main.py',
  javascript: 'main.js',
  java: 'Main.java',
}

type HistoryItem = {
  id: number
  language: Language
  date: string
  status: string
}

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
  const [executionTime, setExecutionTime] = useState<number | null>(null)
const [isRunning, setIsRunning] = useState(false)
  const [saved, setSaved] = useState(false)
  const [copied, setCopied] = useState(false)
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('polyglot-history') || '[]')
    } catch {
      return []
    }
  })

  const changeLanguage = (newLanguage: Language) => {
    setLanguage(newLanguage)
    setCode(sampleCode[newLanguage])
    setOutput('Language changed. Your editor is ready.')
    setStatus('Ready')
    setSaved(false)
  }

  const handleRun = async () => {
  if (isRunning) return

  if (!code.trim()) {
    setOutput('Please write some code before running.')
    return
  }

  setIsRunning(true)
  setStatus('Running')
  setExecutionTime(null)
  setOutput('Executing your program...')

  let finalStatus = 'Failed'

  try {
    const response = await fetch(
      'http://localhost:8082/api/execution/run',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          language,
          code,
        }),
      }
    )

    if (!response.ok) {
      throw new Error(`HTTP Error: ${response.status}`)
    }

    const result = await response.json()

    setExecutionTime(result.executionTime)

    finalStatus = result.success ? 'Success' : 'Failed'
    setStatus(finalStatus)

    const messages = []

    if (result.output) {
      messages.push(result.output)
    }

    if (result.error) {
      messages.push(`Error:\n${result.error}`)
    }

    if (messages.length === 0) {
      messages.push('Program finished with no output.')
    }

    setOutput(messages.join('\n\n'))

  } catch (error) {
    finalStatus = 'Connection Error'
    setStatus(finalStatus)

    setOutput(
      error instanceof Error
        ? `Execution request failed: ${error.message}`
        : 'Unable to connect to the backend.'
    )

  } finally {
    setIsRunning(false)

    const item: HistoryItem = {
      id: Date.now(),
      language,
      date: new Date().toLocaleString(),
      status: finalStatus,
    }

    setHistory(previous => [item, ...previous].slice(0, 20))
  }
}
  const handleStop = () => {
    setOutput('There is no active execution to stop. Backend integration is pending.')
    setStatus('Ready')
  }

  const handleClear = () => {
    setOutput('')
    setStatus('Ready')
  }

  const handleSave = () => {
    localStorage.setItem(
      `polyglot-${language}`,
      JSON.stringify({ code, language, updatedAt: new Date().toISOString() })
    )
    setSaved(true)
    setOutput('Script saved successfully in this browser.')
  }

  const handleLoad = () => {
    const stored = localStorage.getItem(`polyglot-${language}`)
    if (!stored) {
      setOutput('No saved script found for this language.')
      return
    }

    try {
      const data = JSON.parse(stored)
      setCode(data.code)
      setSaved(true)
      setOutput('Saved script loaded successfully.')
    } catch {
      setOutput('Could not load the saved script.')
    }
  }

  const handleDownload = () => {
    const extension = language === 'javascript' ? 'js' : language === 'python' ? 'py' : 'java'
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `main.${extension}`
    link.click()
    URL.revokeObjectURL(url)
    setOutput(`main.${extension} downloaded successfully.`)
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setOutput('Code copied to clipboard successfully.')
      setTimeout(() => setCopied(false), 1800)
    } catch {
      setOutput('Clipboard access failed. Please copy the code manually.')
    }
  }

  const handleReset = () => {
    setCode(sampleCode[language])
    setSaved(false)
    setOutput('Editor reset to original sample code.')
    setStatus('Ready')
  }

  const handleClearHistory = () => {
    setHistory([])
    localStorage.removeItem('polyglot-history')
  }

  return (
    <div className={`studio ${darkMode ? 'dark' : 'light'}`}>
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon"><Code2 size={24} /></div>
          <div className="brand-copy">
            <h2>Polyglot<span>Mesh</span></h2>
            <p>RUNTIME STUDIO</p>
          </div>
        </div>
        <nav className="topbar-nav" aria-label="Main navigation">
          {[
            { name: 'Workspace', label: 'IDE', icon: Code2 },
            { name: 'Explorer', label: 'Explorer', icon: Folder },
            { name: 'History', label: 'Execution History', icon: History },
            { name: 'Settings', label: 'Settings', icon: Settings },
          ].map(({ name, label, icon: Icon }) => (
            <button key={name} type="button" className={activeNav === name ? 'active' : ''}
              aria-current={activeNav === name ? 'page' : undefined}
              onClick={() => setActiveNav(name)}>
              <Icon size={16} /> {label}
            </button>
          ))}
        </nav>
        <div className="topbar-actions">
          <button className="theme-button" type="button" onClick={() => setDarkMode(!darkMode)}
            aria-label={darkMode ? 'Switch to light theme' : 'Switch to dark theme'}>
            {darkMode ? <Moon size={16} /> : <Sun size={16} />}
            {darkMode ? 'Dark' : 'Light'}
          </button>
          <div className="user-profile">
            <span className="avatar">DS</span>
            <div className="user-copy"><strong>Dev Studio</strong><span>Personal workspace</span></div>
          </div>
        </div>
      </header>
      <aside className="sidebar">
        <div className="workspace-switcher">
          <div className="workspace-avatar"><LayoutDashboard size={18} /></div>
          <div className="workspace-copy">
            <span>Workspace</span>
            <strong>V1</strong>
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

        <div className="sidebar-bottom">
          <div className="panel-heading">
            <div className="panel-heading-icon"><Activity size={17} /></div>
            <div><strong>GraalVM Runtime</strong><p>Workspace languages</p></div>
          </div>
          <ul className="runtime-languages">
            <li><span className="language-dot python" />Python</li>
            <li><span className="language-dot javascript" />JavaScript</li>
            <li><span className="language-dot java" />Java</li>
          </ul>
        </div>
      </aside>

      <main className="main-area">
        <div className="workspace-content">
          {activeNav === 'Workspace' ? (
            <>
              <div className="welcome-row">
                <div>
                  <div className="workspace-path">Workspace <span>/</span> V1</div>
                  <div className="workspace-heading">
                    <h1>Runtime workspace</h1>
                    <span className="status-pill"><span className="status-dot" /> {status}</span>
                  </div>
                  <p>Write, execute and monitor your polyglot programs.</p>
                </div>
                <details className="file-options">
                  <summary>File options</summary>
                  <div className="editor-extra-actions">
                    <button onClick={handleCopy}>{copied ? <Check size={15} /> : <Copy size={15} />}{copied ? 'Copied' : 'Copy Code'}</button>
                    <button onClick={handleDownload}><Download size={15} /> Download</button>
                    <button onClick={handleReset}><RotateCcw size={15} /> Reset</button>
                    <button onClick={handleLoad}><Folder size={15} /> Load Saved</button>
                  </div>
                </details>
              </div>

              <div className="editor-layout">
                <div className="editor-column">
                  <section className="editor-section" aria-label="Code editor">
                    <div className="editor-commandbar">
                      <strong><span className="workspace-avatar"><Code2 size={17} /></span> V1</strong>
                      <div className="run-actions">
                        <button className="save-button" onClick={handleSave}>
                          {saved ? <Check size={16} /> : <Save size={16} />}
                          {saved ? 'Saved' : 'Save Script'}
                        </button>
                        <button
  className="run-button"
  onClick={handleRun}
  disabled={isRunning}
>
  <Play size={15} fill="currentColor" />
  {isRunning ? 'Running...' : 'Run Code'}
</button>
                        <button className="stop-button" onClick={handleStop}><Square size={14} /> Stop</button>
                      </div>
                    </div>
                    <div className="editor-toolbar">
                      <div className="editor-toolbar-left">
                        <div className="language-tabs">
                          {(['python', 'javascript', 'java'] as Language[]).map((lang) => (
                            <button
                              key={lang}
                              className={language === lang ? `selected ${lang}` : ''}
                              onClick={() => changeLanguage(lang)}
                            >
                              <span className={`language-dot ${lang}`} />
                              {files[lang]}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="editor-container">
                      <Editor
                        height="100%"
                        language={language}
                        value={code}
                        onChange={(value) => {
                          setCode(value ?? '')
                          setSaved(false)
                        }}
                        theme={darkMode ? 'vs-dark' : 'light'}
                        options={{
                          fontSize: 14,
                          minimap: { enabled: false },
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
                      <div className="editor-status"><span className="status-dot" /> {status}</div>
                      <div className="editor-tools"><span>{files[language]}</span><span>UTF-8</span><span>Spaces: 4</span></div>
                    </div>

                  </section>

                  <section className="console-panel" aria-label="Terminal output">
                    <div className="console-heading">
                      <div className="console-title"><Terminal size={17} /><strong>Console</strong></div>
                      <button onClick={handleClear}>Clear console</button>
                    </div>
                    <div className="console-body">
                      <div className="console-prompt"><span>➜</span> polyglotmesh <span className="prompt-path">~</span></div>
                      <pre className="console-output">{output}</pre>
                    </div>
                  </section>
                </div>

                <aside className="runtime-panel">
                  <div className="panel-heading">
                    <div className="panel-heading-icon"><Activity size={17} /></div>
                    <div><h3>Execution Metrics</h3><p>GraalVM runtime</p></div>
                  </div>

                  <div className="runtime-status-card">
                    <div className="status-card-top"><span>RUNTIME STATUS</span></div>
                    <div className="runtime-status-value"><span className="status-dot" /> {status}</div>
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
                    <div className="environment-title"><h4>Runtime information</h4></div>
                    <div><span>Language</span><strong>{language}</strong></div>
                    <div><span>Engine</span><strong>GraalVM</strong></div>
                  </div>

                </aside>
              </div>
            </>
          ) : activeNav === 'History' ? (
            <section className="history-page">
              <div className="welcome-row">
                <div>
                  <div className="eyebrow"><span className="eyebrow-line" /> YOUR ACTIVITY</div>
                  <h1>Execution <span>History</span></h1>
                  <p>Review your recent run attempts.</p>
                </div>
                <button className="save-button" onClick={handleClearHistory}><Trash2 size={16} /> Clear History</button>
              </div>
              {history.length === 0 ? (
                <div className="empty-history">
                  <History size={35} />
                  <h3>No execution history yet</h3>
                  <p>Your run attempts will appear here.</p>
                  <button className="run-button" onClick={() => setActiveNav('Workspace')}>Go to Workspace</button>
                </div>
              ) : (
                <div className="history-list">
                  {history.map(item => (
                    <div className="history-item" key={item.id}>
                      <div className="history-icon"><FileCode size={18} /></div>
                      <div className="history-details">
                        <strong>{item.language.toUpperCase()} program</strong>
                        <span>{item.date}</span>
                      </div>
                      <span className="history-status">{item.status}</span>
                      <button className="history-open" onClick={() => setActiveNav('Workspace')}>Open</button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          ) : (
            <section className="history-page">
              <div className="welcome-row">
                <div>
                  <div className="eyebrow"><span className="eyebrow-line" /> POLYGLOTMESH</div>
                  <h1>{activeNav}</h1>
                  <p>This section is ready for future development.</p>
                </div>
              </div>
              <div className="empty-history">
                <Settings size={35} />
                <h3>{activeNav} is coming soon</h3>
                <p>We will add more workspace tools here.</p>
                <button className="run-button" onClick={() => setActiveNav('Workspace')}>Back to Workspace</button>
              </div>
            </section>
          )}

        </div>
      </main>
    </div>
  )
}

export default App
