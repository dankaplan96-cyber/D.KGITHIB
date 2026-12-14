# LBA3: set up a new Windows computer for the local agent (the user, 14.12: "a new computer, a setup script").
# Run it in a PowerShell window (NEW-COMPUTER.he.md has the one line to paste) or with new-computer.cmd, not from inside the Claude app: the app is packaged (MSIX) and what
# it runs stays inside its own container (HANDOVER-DESKTOP.md, pitfalls).
#
# What it does, each step skipped when already done:
#   1. installs Git, Node.js LTS, Python 3.12 and Blender with winget;
#   2. clones the game to %USERPROFILE%\dev\D.KGITHIB (outside OneDrive), branch ccr-c1c2c4b9-dep6ed;
#   3. installs the test lab (Playwright 1.64.1 and its Chromium), the desktop app's build tools, and numpy;
#   4. lets the tests under lba3\tests find Playwright (a junction lba3\node_modules -> tools\testlab\node_modules);
#   5. puts the local agent's memory (tools\testlab\handover\memory) where Claude Code reads it for this folder;
#   6. sets "High performance" (the real graphics card) for the Test Lab's Electron and Playwright's Chromium.
# It needs no passwords or keys. Git asks you to sign in to GitHub only the first time the agent pushes.
# It does not install the Claude app: download it from claude.ai/download and sign in.

$ErrorActionPreference = 'Continue'   # (not Stop: Windows PowerShell 5.1 turns a native tool's stderr into an error; each step checks itself)
$Branch = 'ccr-c1c2c4b9-dep6ed'
$Repo = 'https://github.com/dankaplan96-cyber/D.KGITHIB.git'
$Dest = Join-Path $env:USERPROFILE 'dev\D.KGITHIB'

function Step($t) { Write-Host ''; Write-Host "== $t" -ForegroundColor Cyan }
function ReloadPath { $env:Path = [Environment]::GetEnvironmentVariable('Path', 'Machine') + ';' + [Environment]::GetEnvironmentVariable('Path', 'User') }
function Has($cmd) { [bool](Get-Command $cmd -ErrorAction SilentlyContinue) }

Step '1. Git, Node.js, Python, Blender (winget)'
if (-not (Has 'winget')) { throw 'winget is missing: install "App Installer" from the Microsoft Store, then run this again.' }
$apps = @(
  @{ id = 'Git.Git'; cmd = 'git' },
  @{ id = 'OpenJS.NodeJS.LTS'; cmd = 'node' },
  @{ id = 'Python.Python.3.12'; cmd = 'py' },
  @{ id = 'BlenderFoundation.Blender'; cmd = $null }
)
foreach ($a in $apps) {
  if ($a.cmd -and (Has $a.cmd)) { Write-Host "  $($a.id): already there"; continue }
  $listed = winget list --id $a.id -e --accept-source-agreements 2>$null | Select-String $a.id
  if ($listed) { Write-Host "  $($a.id): already there"; continue }
  Write-Host "  installing $($a.id) ..."
  winget install --id $a.id -e --silent --accept-package-agreements --accept-source-agreements
  if ($LASTEXITCODE -ne 0) { Write-Warning "  winget could not install $($a.id) (code $LASTEXITCODE): install it by hand, then run this again." }
}
ReloadPath
foreach ($c in 'git', 'node', 'npm') { if (-not (Has $c)) { throw "$c is still not found: close this window, open new-computer.cmd again." } }

Step "2. The game's code in $Dest"
if (Test-Path (Join-Path $Dest '.git')) {
  Write-Host '  already cloned: fetching'
  git -C $Dest fetch origin $Branch
} else {
  New-Item -ItemType Directory -Force -Path (Split-Path $Dest) | Out-Null
  git clone --branch $Branch $Repo $Dest
}
if (-not (Test-Path (Join-Path $Dest 'lba3\src\main.js'))) { throw "the clone did not finish ($Dest): check the internet connection and run this again." }
$Lba = Join-Path $Dest 'lba3'

Step '3. The test lab, Playwright and its Chromium, the desktop build tools, numpy'
Push-Location (Join-Path $Lba 'tools\testlab'); npm install --no-audit --no-fund; npx playwright install chromium; Pop-Location
Push-Location (Join-Path $Lba 'desktop'); npm ci --no-audit --no-fund; Pop-Location
if (Has 'py') { py -3 -m pip install --user --quiet numpy } else { Write-Warning '  Python not found: numpy skipped (only the Blender tools need it).' }

Step '4. The tests find Playwright'
$nm = Join-Path $Lba 'node_modules'
if (-not (Test-Path $nm)) { cmd /c mklink /J "$nm" "$(Join-Path $Lba 'tools\testlab\node_modules')" | Out-Null; Write-Host '  junction made' } else { Write-Host '  already there' }

Step "5. The local agent's memory"
$key = ($Dest -replace '[^A-Za-z0-9]', '-')
$mem = Join-Path $env:USERPROFILE ".claude\projects\$key\memory"
New-Item -ItemType Directory -Force -Path $mem | Out-Null
Copy-Item (Join-Path $Lba 'tools\testlab\handover\memory\*.md') $mem -Force
Write-Host "  copied to $mem"

Step '6. High performance graphics for the test browsers'
$gpu = 'HKCU:\Software\Microsoft\DirectX\UserGpuPreferences'
if (-not (Test-Path $gpu)) { New-Item -Path $gpu -Force | Out-Null }
$exes = @(Join-Path $Lba 'tools\testlab\node_modules\electron\dist\electron.exe')
$pw = Join-Path $env:LOCALAPPDATA 'ms-playwright'
if (Test-Path $pw) { $exes += Get-ChildItem $pw -Recurse -Filter chrome.exe -ErrorAction SilentlyContinue | ForEach-Object FullName }
foreach ($e in $exes) { if (Test-Path $e) { New-ItemProperty -Path $gpu -Name $e -Value 'GpuPreference=2;' -PropertyType String -Force | Out-Null; Write-Host "  $e" } }

Step 'Done'
Write-Host "  The game's folder: $Dest"
Write-Host "  Next: open the Claude app -> Code -> choose that folder, and paste the line from lba3\tools\setup\NEW-COMPUTER.he.md."
Write-Host '  Your saves from the old computer: copy %APPDATA%\LBA3 The Awakening from it to the same place here.'
