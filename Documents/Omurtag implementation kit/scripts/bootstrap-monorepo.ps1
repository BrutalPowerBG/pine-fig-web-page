param([string]$RepoPath)
. (Join-Path $PSScriptRoot '_common.ps1')
$RepoPath = Get-RepoPath $RepoPath
$templates = Join-Path $KitRoot 'templates'

if (-not (Test-Path -LiteralPath $RepoPath)) { New-Item -ItemType Directory -Path $RepoPath | Out-Null }
if (-not (Test-Path -LiteralPath (Join-Path $RepoPath '.git'))) {
    # GitHub repos for this account are SHA-256; a SHA-1 local repo cannot be pushed to them.
    & git -C $RepoPath init -b main --object-format=sha256 | Out-Null
    Write-Output "git init $RepoPath"
}

$copied = 0; $skipped = 0
Get-ChildItem -LiteralPath $templates -Recurse -File -Force | ForEach-Object {
    $rel = $_.FullName.Substring($templates.Length + 1)
    if ($rel -like '_later\*') { return }
    # "dot-" prefix lets dotfiles survive tooling that ignores them
    $rel = ($rel -split '\\' | ForEach-Object { $_ -replace '^dot-', '.' }) -join '\'
    $dest = Join-Path $RepoPath $rel
    if (Test-Path -LiteralPath $dest) { $skipped++; return }
    $dir = Split-Path -Parent $dest
    if (-not (Test-Path -LiteralPath $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
    Copy-Item -LiteralPath $_.FullName -Destination $dest
    $copied++
}
Write-Output "Copied $copied file(s), skipped $skipped existing file(s) into $RepoPath"
Write-Output "Later-phase templates remain in templates\_later (copy them in the step that needs them)."
