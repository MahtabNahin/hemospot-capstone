$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$engine = Join-Path $root 'engine'
$web = Join-Path $root 'web'

Write-Host "Starting Hemospot engine on http://127.0.0.1:8000"
Start-Process -FilePath 'python' -ArgumentList @('-m','uvicorn','main:app','--app-dir',"`"$engine`"",'--host','127.0.0.1','--port','8000') -WorkingDirectory $engine -WindowStyle Minimized

Write-Host "Starting Hemospot Lite page on http://127.0.0.1:5173"
Start-Process -FilePath 'npm' -ArgumentList @('run','dev') -WorkingDirectory $web -WindowStyle Minimized

Start-Sleep -Seconds 5
Start-Process 'http://127.0.0.1:5173'