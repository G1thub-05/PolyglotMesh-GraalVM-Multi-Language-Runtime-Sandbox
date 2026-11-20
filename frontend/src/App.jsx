import React, { useState } from 'react';
import Editor from '@monaco-editor/react';

const DEFAULT_CODE = {
    python: `# PolyglotMesh Python Sandbox\nprint("Hello from Python inside GraalVM!")\n\nprice = 100\ndiscount = 0.15\nprint(f"Final Price: {price * (1 - discount)}")`,
    javascript: `// PolyglotMesh JavaScript Sandbox\nconsole.log("Hello from JS inside GraalVM!");\n\nconst validateOrder = (amount) => amount > 0 ? "Valid" : "Invalid";\nconsole.log("Order Status:", validateOrder(250));`,
    java: `// PolyglotMesh Java Reference\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Java Host Runtime Active");\n    }\n}`
};

const LANGUAGES = [
    { id: 'python', label: 'Python' },
    { id: 'javascript', label: 'JavaScript' },
    { id: 'java', label: 'Java' }
];

function App() {
    const [activeLang, setActiveLang] = useState('python');
    const [codeByLang, setCodeByLang] = useState(DEFAULT_CODE);

    const handleEditorChange = (value) => {
        setCodeByLang((prev) => ({
            ...prev,
            [activeLang]: value || ''
        }));
    };

    return (
        <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: '#1e1e1e', color: '#ffffff', fontFamily: 'Segoe UI, sans-serif' }}>
            {/* Top Header */}
            <header style={{ padding: '12px 20px', backgroundColor: '#252526', borderBottom: '1px solid #333', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>PolyglotMesh IDE</h2>
                <span style={{ fontSize: '12px', color: '#9cdcfe' }}>GraalVM Multi-Language Sandbox</span>
            </header>

            {/* Language Tabs Bar */}
            <div style={{ display: 'flex', backgroundColor: '#2d2d2d', borderBottom: '1px solid #333' }}>
                {LANGUAGES.map((lang) => (
                    <button
                        key={lang.id}
                        onClick={() => setActiveLang(lang.id)}
                        style={{
                            padding: '10px 20px',
                            backgroundColor: activeLang === lang.id ? '#1e1e1e' : 'transparent',
                            color: activeLang === lang.id ? '#ffffff' : '#969696',
                            border: 'none',
                            borderTop: activeLang === lang.id ? '2px solid #007acc' : '2px solid transparent',
                            cursor: 'pointer',
                            fontSize: '14px',
                            fontWeight: activeLang === lang.id ? 600 : 400
                        }}
                    >
                        {lang.label}
                    </button>
                ))}
            </div>

            {/* Monaco Editor Area */}
            <div style={{ flex: 1, overflow: 'hidden' }}>
                <Editor
                    height="100%"
                    language={activeLang}
                    theme="vs-dark"
                    value={codeByLang[activeLang]}
                    onChange={handleEditorChange}
                    options={{
                        fontSize: 14,
                        minimap: { enabled: false },
                        automaticLayout: true,
                        scrollBeyondLastLine: false
                    }}
                />
            </div>
        </div>
    );
}

export default App;