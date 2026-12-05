# PolyglotMesh End-to-End API Smoke Test
$baseUrl = 'http://localhost:8080/api'

Write-Host '1. Checking /api/health...' -ForegroundColor Cyan
$health = Invoke-RestMethod -Uri "$baseUrl/health" -Method Get
Write-Host "   Status: $($health.status) | Java: $($health.javaVersion)" -ForegroundColor Green

Write-Host '2. Testing /api/execute (Python)...' -ForegroundColor Cyan
$pyBody = @{ language = 'python'; code = 'print(21 * 2)' } | ConvertTo-Json
$pyRes = Invoke-RestMethod -Uri "$baseUrl/execute" -Method Post -ContentType 'application/json' -Body $pyBody
Write-Host "   Output: $($pyRes.output) ($($pyRes.executionTimeMs) ms)" -ForegroundColor Green

Write-Host '3. Testing /api/audit (Zero-Serialization Shared Memory)...' -ForegroundColor Cyan
$auditRes = Invoke-RestMethod -Uri "$baseUrl/audit" -Method Get
Write-Host "   Audit Result: $($auditRes.output.Split([Environment]::NewLine)[0])" -ForegroundColor Green

Write-Host 'All API smoke checks passed!' -ForegroundColor Yellow
