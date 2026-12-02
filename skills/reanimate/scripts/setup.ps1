# PowerShell setup wrapper delegating to setup.mjs (Node 18+ or Bun).
$ErrorActionPreference = "Stop"
$Here = Split-Path -Parent $MyInvocation.MyCommand.Path
if (Get-Command node -ErrorAction SilentlyContinue) {
  & node (Join-Path $Here "setup.mjs")
} elseif (Get-Command bun -ErrorAction SilentlyContinue) {
  & bun (Join-Path $Here "setup.mjs")
} else {
  Write-Error "node (18+) or bun is required"
  exit 1
}
