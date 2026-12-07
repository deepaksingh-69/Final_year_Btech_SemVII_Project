$ErrorActionPreference='Stop'
Push-Location (Split-Path $PSScriptRoot)
try {
  python -m pip install -r Source/requirements.txt
  if ($LASTEXITCODE) {throw 'Dependency installation failed'}
  python Source/setup_models.py
  if ($LASTEXITCODE) {throw 'Model setup failed'}
  python -m PyInstaller --windowed --onefile --name 'Deepfake Detective' --distpath . --workpath .work/build --specpath .work --collect-binaries onnxruntime --collect-all _soundfile_data Source/app.py
  if ($LASTEXITCODE) {throw 'Executable build failed'}
} finally {Pop-Location}

