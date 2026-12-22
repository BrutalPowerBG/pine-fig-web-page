param([switch]$List)
. (Join-Path $PSScriptRoot '_common.ps1')

$steps = Get-Steps
if ($List) {
    $steps | ForEach-Object { '{0} {1} {2}' -f ($(if ($_.Done) { '[x]' } else { '[ ]' })), $_.Id, $_.Title }
    exit 0
}

$next = $steps | Where-Object { -not $_.Done } | Select-Object -First 1
if (-not $next) { Write-Output 'All steps are done.'; exit 0 }

$done = ($steps | Where-Object { $_.Done }).Count
Write-Output ("Next step: {0} {1}   ({2}/{3} done)" -f $next.Id, $next.Title, $done, $steps.Count)
Write-Output ("RepoPath : {0}" -f (Get-RepoPath))
Write-Output ''

$lines = Get-Content -LiteralPath $PlanFile -Encoding UTF8
$start = -1
for ($i = 0; $i -lt $lines.Count; $i++) {
    if ($lines[$i] -match ('^###\s+' + [regex]::Escape($next.Id) + '\b')) { $start = $i; break }
}
if ($start -lt 0) { Write-Warning "Section for $($next.Id) not found in IMPLEMENTATION_PLAN.md"; exit 1 }
$end = $lines.Count
for ($j = $start + 1; $j -lt $lines.Count; $j++) {
    if ($lines[$j] -match '^(###|##)\s' -or $lines[$j] -match '^---\s*$') { $end = $j; break }
}
$lines[$start..($end - 1)] | ForEach-Object { Write-Output $_ }

$handoff = Join-Path $KitRoot 'HUMAN_TODO.md'
if (Test-Path -LiteralPath $handoff) {
    Write-Output ''
    Write-Warning 'HUMAN_TODO.md exists: the human still has open setup tasks. Check it before continuing.'
}
