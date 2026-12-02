# Windows render: pick video -> gates -> render Preview/Video to out\<video>_<preview|full>_vN.mp4 (never overwrites) -> contact sheets.
#   .\render.ps1 [-Video S28] [-Full] [-SkipGates]
param([string]$Video, [switch]$Full, [switch]$SkipGates)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
if (-not (Test-Path node_modules\remotion)) { Write-Host 'First run: npm install...'; npm install; if ($LASTEXITCODE) { throw 'npm install failed' } }
if (-not $Video) {
  $vids = @(Get-ChildItem src\videos -Directory | Where-Object { $_.Name -ne '_template' } | ForEach-Object { $_.Name })
  Write-Host 'Videos:'; for ($i = 0; $i -lt $vids.Count; $i++) { Write-Host ("  {0}) {1}" -f ($i + 1), $vids[$i]) }
  if ($vids.Count -eq 1) { $Video = $vids[0] } else { $Video = $vids[[int](Read-Host 'Which video (number)') - 1] }
}
if (-not (Test-Path "src\videos\$Video")) { throw "No such video folder: src\videos\$Video" }
$env:VIDEO = $Video
if (-not $SkipGates) {
  Write-Host '== gates =='
  npx tsx --tsconfig "src/videos/$Video/tsconfig.json" src/engine/check/gates.ts
  if ($LASTEXITCODE) { Write-Host 'GATES FAILED - fix the problems above (or re-run with -SkipGates to render anyway).' -ForegroundColor Red; exit 1 }
}
if ($Full) { $comp = 'Video'; $suf = 'full' } else { $comp = 'Preview'; $suf = 'preview' }
New-Item -ItemType Directory -Force out | Out-Null
$n = 1; while (Test-Path "out\${Video}_${suf}_v$n.mp4") { $n++ }
$file = "out\${Video}_${suf}_v$n.mp4"
npx remotion render src/index.ts $comp $file --codec h264 --gl=angle --concurrency=4
if ($LASTEXITCODE) { Write-Host 'RENDER FAILED' -ForegroundColor Red; exit 1 }
Write-Host "Saved: $file"
if (Get-Command python -ErrorAction SilentlyContinue) {
  python -I src/engine/tools/sheet.py $file "..\review\${Video}_v${n}_sheets" 0.5
}
