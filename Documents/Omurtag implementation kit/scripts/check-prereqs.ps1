param([string]$RepoPath)
. (Join-Path $PSScriptRoot '_common.ps1')
$ErrorActionPreference = 'Continue'
$RepoPath = Get-RepoPath $RepoPath
$fail = 0

function Report($ok, $name, $detail, $fix, [switch]$Optional) {
    if ($ok) { Write-Output ("[ OK ] {0} {1}" -f $name, $detail) }
    elseif ($Optional) { Write-Output ("[WARN] {0} {1}  -> {2}" -f $name, $detail, $fix) }
    else { Write-Output ("[FAIL] {0} {1}  -> {2}" -f $name, $detail, $fix); $script:fail++ }
}

$git = Get-Command git -ErrorAction SilentlyContinue
Report ([bool]$git) 'git' '' 'Install Git for Windows: https://git-scm.com/download/win'

$node = Get-Command node -ErrorAction SilentlyContinue
if ($node) {
    $v = (& node --version).Trim()
    $major = [int](($v -replace '^v', '').Split('.')[0])
    Report ($major -ge 24) 'node' $v 'Install Node.js 24 LTS: winget install OpenJS.NodeJS.LTS'
} else {
    Report $false 'node' 'not found' 'Install Node.js 24 LTS: winget install OpenJS.NodeJS.LTS  (then reopen the terminal)'
}

$pnpm = Get-Command pnpm -ErrorAction SilentlyContinue
if ($pnpm) { Report $true 'pnpm' ((& pnpm --version) | Out-String).Trim() '' }
else { Report $false 'pnpm' 'not found' 'Run: corepack enable pnpm   (or: npm install -g pnpm)' }

$docker = Get-Command docker -ErrorAction SilentlyContinue
Report ([bool]$docker) 'docker' '(optional, for local Postgres/Mailpit)' 'Optional. Use a hosted dev DB instead (Neon/Render).' -Optional

$psql = Get-Command psql -ErrorAction SilentlyContinue
Report ([bool]$psql) 'psql' '(optional)' 'Optional: handy for debugging the DB.' -Optional

Report (Test-Path -LiteralPath $RepoPath) 'RepoPath' $RepoPath 'Created in MVP-01' -Optional
if (Test-Path -LiteralPath $RepoPath) {
    Report (Test-Path -LiteralPath (Join-Path $RepoPath '.git')) 'git repo' '' "Run: git -C `"$RepoPath`" init -b main" -Optional
    $envFile = Join-Path $RepoPath '.env'
    $hasDb = (Test-Path -LiteralPath $envFile) -and ((Get-Content -LiteralPath $envFile -Raw) -match '(?m)^DATABASE_URL=\S+')
    Report $hasDb '.env DATABASE_URL' '' 'Copy .env.example to .env and set DATABASE_URL (HUMAN_CHECKLIST A2)' -Optional
}

if ($fail -gt 0) { Write-Output "`n$fail required prerequisite(s) missing."; exit 1 }
Write-Output "`nRequired prerequisites OK."
exit 0
