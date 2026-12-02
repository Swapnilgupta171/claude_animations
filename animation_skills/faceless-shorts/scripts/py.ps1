$fh = if ($env:FACELESS_HOME) { $env:FACELESS_HOME } else { "$HOME\.faceless-shorts" }
$py = "$fh\venv\Scripts\python.exe"
if (Test-Path $py) {
    & $py @args
} else {
    python @args
}

