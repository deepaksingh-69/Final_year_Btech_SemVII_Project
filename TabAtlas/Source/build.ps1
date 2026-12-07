$ErrorActionPreference='Stop'
$tool=Join-Path $env:WINDIR 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
$work=Join-Path ([IO.Path]::GetTempPath()) ([Guid]::NewGuid().ToString()+'.html')
$html=[IO.File]::ReadAllText((Join-Path $PSScriptRoot '../Extension/index.html'))
$logic=[IO.File]::ReadAllText((Join-Path $PSScriptRoot '../Extension/core.js'))
[IO.File]::WriteAllText($work,$html.Replace('<script src="core.js"></script>',"<script>$logic</script>").Replace('<script src="app.js"></script>',("<script>"+[IO.File]::ReadAllText((Join-Path $PSScriptRoot '../Extension/app.js'))+"</script>")))
try {
  $dest=Join-Path (Split-Path $PSScriptRoot) 'TabAtlas.exe'
  $binary=$work+'.exe'
  & $tool /nologo /target:winexe "/out:$binary" "/resource:$work,planner" /reference:System.Windows.Forms.dll (Join-Path $PSScriptRoot 'Launcher.cs')
  if ($LASTEXITCODE -ne 0) {throw 'Compilation failed.'}
  Copy-Item -LiteralPath $binary -Destination $dest -Force
  Remove-Item -LiteralPath $binary
} finally {Remove-Item -LiteralPath $work}
