
Write-Host "Checking dependencies..."
python -c "import fastapi, torch, uvicorn, PIL" 2>$null
if ($LASTEXITCODE -ne 0) {
    Write-Host "Installing missing dependencies..."
    pip install -r backend/requirements.txt
}

Write-Host "Checking for model file..."
if (!(Test-Path "backend/mnist_cnn.pt")) {
    Write-Host "Model not found. Training model..."
    Set-Location "backend"
    python train.py
    Set-Location ".."
}

Write-Host "Starting Backend..."
$backend = Start-Process -FilePath "python" -ArgumentList "-m uvicorn main:app --reload" -WorkingDirectory "backend" -PassThru -NoNewWindow
Write-Host "Backend started (PID: $($backend.Id))"

Write-Host "Starting Frontend..."
Set-Location "frontend"
npm run dev
