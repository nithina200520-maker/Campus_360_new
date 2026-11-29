# Smart Campus 360 - PowerShell Runner
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "Starting Smart Campus 360 Local Development Servers..." -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan

$pyExe = "C:\Users\nithi\AppData\Local\Python\pythoncore-3.14-64\python.exe"
if (-not (Test-Path $pyExe)) {
    $pyExe = "C:\Users\nithi\AppData\Local\Python\bin\python.exe"
}
if (-not (Test-Path $pyExe)) {
    $pyExe = "python"
}

$env:PATH = "C:\Users\nithi\AppData\Local\Python\pythoncore-3.14-64;C:\Users\nithi\AppData\Local\Python\bin;" + $env:PATH
& $pyExe run.py
