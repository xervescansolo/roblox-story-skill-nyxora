# In This Town Roblox Shorts skill installer (c) Nyxora - Windows wrapper.
# Usage: powershell -ExecutionPolicy Bypass -File install.ps1
Set-Location $PSScriptRoot
if (Get-Command python -ErrorAction SilentlyContinue) {
    python install.py @args
} elseif (Get-Command py -ErrorAction SilentlyContinue) {
    py install.py @args
} else {
    Write-Host "Python 3 not found. Install it from https://www.python.org, then run: python install.py"
    exit 1
}
exit $LASTEXITCODE
