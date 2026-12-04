# PolyglotMesh Local Demo Launcher
Write-Host 'Starting PolyglotMesh Backend (Spring WebFlux on port 8080)...' -ForegroundColor Cyan
Start-Process powershell -ArgumentList '-NoExit', '-Command', 'cd backend; mvn spring-boot:run'

Write-Host 'Starting PolyglotMesh Frontend (React + Vite on port 5173)...' -ForegroundColor Green
Start-Process powershell -ArgumentList '-NoExit', '-Command', 'cd frontend; npm run dev'

Write-Host 'Both servers launched! Open http://localhost:5173 in your browser.' -ForegroundColor Yellow
