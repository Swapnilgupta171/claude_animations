param (
    [Parameter(Position=0)]
    [string]$Style,

    [Parameter(Position=1)]
    [string]$Name,

    [string]$Dir,

    [switch]$List
)

$SkillDir = Split-Path -Parent $PSScriptRoot
$StylesDir = Join-Path $SkillDir "styles"
$AvailableStyles = Get-ChildItem -Directory $StylesDir | Select-Object -ExpandProperty Name

if ($List -or $Style -eq "--list") {
    $AvailableStyles
    exit 0
}

if (-not $Style -or -not $Name) {
    Write-Error "Usage: new_video.ps1 -Style <style> -Name <short-name> [-Dir <parent>]`nStyles: $($AvailableStyles -join ' ')"
    exit 2
}

$ParentDir = if ($Dir) { $Dir } else { Join-Path $HOME "faceless-shorts" }
$Src = Join-Path $StylesDir "$Style\example"

if (-not (Test-Path $Src)) {
    Write-Error "Style '$Style' not found. Available styles: $($AvailableStyles -join ' ')"
    exit 2
}

$Dst = Join-Path $ParentDir $Name
if (Test-Path $Dst) {
    Write-Error "$Dst already exists: pick another name"
    exit 2
}

New-Item -ItemType Directory -Path $ParentDir -Force | Out-Null
Copy-Item -Path $Src -Destination $Dst -Recurse -Force
New-Item -ItemType Directory -Path (Join-Path $Dst "renders") -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $Dst "review") -Force | Out-Null
Remove-Item -Path (Join-Path $Dst "data\narration.wav") -Force -ErrorAction SilentlyContinue
Remove-Item -Path (Join-Path $Dst "data\mix.wav") -Force -ErrorAction SilentlyContinue

Write-Host $Dst
Write-Host "style: $Style. Read $StylesDir\$Style\STYLE.md, then rewrite script.json + src/shots.js"

