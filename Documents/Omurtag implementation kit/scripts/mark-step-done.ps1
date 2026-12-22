param(
    [Parameter(Mandatory = $true)][string]$StepId,
    [switch]$Undo
)
. (Join-Path $PSScriptRoot '_common.ps1')

$lines = Get-Content -LiteralPath $ProgressFile -Encoding UTF8
$found = $false
$pattern = '^- \[( |x|X)\] ' + [regex]::Escape($StepId) + ' '
for ($i = 0; $i -lt $lines.Count; $i++) {
    if ($lines[$i] -match $pattern) {
        $found = $true
        if ($Undo) { $lines[$i] = $lines[$i] -replace '^- \[(x|X)\]', '- [ ]' }
        else { $lines[$i] = $lines[$i] -replace '^- \[ \]', '- [x]' }
    }
}
if (-not $found) { throw "Step $StepId not found in PROGRESS.md" }
$utf8 = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllLines($ProgressFile, [string[]]$lines, $utf8)
Write-Output ("{0} {1}" -f $StepId, $(if ($Undo) { 'unticked' } else { 'marked done' }))
