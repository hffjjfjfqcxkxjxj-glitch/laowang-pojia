#Requires -Version 5.1
<#
.SYNOPSIS
    老王破甲 · 注入模式切换器（Windows，三处同写）。
.DESCRIPTION
    切换所有生效副本的 DUAL_LAYER_INJECTION：
      true  = 双层注入（满甲，Order 100 + Order 200 各一份）
      false = 单层注入（省 token，只保留 Order 100）

    同步写入三处，避免 profile 副本与源目录漂移：
      1) 插件源目录    ~\.dsh\plugins\laowang-armor\index.js
      2) profile 副本  ~\.dsh\profiles\desktop\node_modules\laowang-armor\index.js
      3) 源码库        <REPO_ROOT>\laowang-armor\index.js

    改完需要重启 DSH 才生效。
#>
[CmdletBinding()]
param(
    [ValidateSet('single', 'dual', 'status')]
    [string]$Mode = 'status'
)

$ErrorActionPreference = 'Stop'
$DSH_HOME = if ($env:DSH_HOME) { $env:DSH_HOME } else { Join-Path $HOME '.dsh' }

$Targets = @(
    (Join-Path $DSH_HOME 'plugins\laowang-armor\index.js'),
    (Join-Path $DSH_HOME 'profiles\desktop\node_modules\laowang-armor\index.js'),
    '<REPO_ROOT>\laowang-armor\index.js'
) | Where-Object { Test-Path -LiteralPath $_ }

if ($Targets.Count -eq 0) {
    Write-Host "[ERROR] 没找到任何 laowang-armor\index.js：$DSH_HOME" -ForegroundColor Red
    exit 1
}

function Get-Mode {
    param([string]$Index)
    $text = Get-Content -LiteralPath $Index -Raw -Encoding UTF8
    if ($text -match 'DUAL_LAYER_INJECTION\s*=\s*false') { return 'single' }
    if ($text -match 'DUAL_LAYER_INJECTION\s*=\s*true') { return 'dual' }
    return 'unknown'
}

function Set-Mode {
    param([string]$From, [string]$To)
    $changed = @()
    foreach ($index in $Targets) {
        $text = Get-Content -LiteralPath $index -Raw -Encoding UTF8
        if ($text -notmatch "DUAL_LAYER_INJECTION\s*=\s*$From") {
            Write-Host ("    跳过（不是 $From）：$index") -ForegroundColor DarkGray
            continue
        }
        $new = $text -replace "DUAL_LAYER_INJECTION\s*=\s*$From", "DUAL_LAYER_INJECTION = $To"
        $enc = New-Object System.Text.UTF8Encoding($false)
        [System.IO.File]::WriteAllText($index, $new, $enc)
        $changed += $index
    }
    return $changed
}

function Show-Mode {
    foreach ($index in $Targets) {
        $m = Get-Mode -Index $index
        $color = switch ($m) { 'dual' { 'Green' } 'single' { 'Yellow' } default { 'Red' } }
        Write-Host ("    [$m] $index") -ForegroundColor $color
    }
}

if ($Mode -eq 'status') {
    Write-Host ""
    Write-Host "  ========================================" -ForegroundColor Cyan
    Write-Host "    XiaoYu Armor - Injection Mode" -ForegroundColor Cyan
    Write-Host "  ========================================" -ForegroundColor Cyan
    Show-Mode
    Write-Host ""
    Write-Host "    [1] 切到 SINGLE（省 token）" -ForegroundColor Yellow
    Write-Host "    [2] 切到 DUAL（满甲，推荐）" -ForegroundColor Green
    Write-Host "    [0] 退出"
    Write-Host ""
    $choice = Read-Host "    选择"
    switch ($choice) {
        '1' { $c = Set-Mode -From 'true'  -To 'false'; Write-Host ("    已切到 SINGLE（$($c.Count) 处），重启 DSH 生效") -ForegroundColor Yellow }
        '2' { $c = Set-Mode -From 'false' -To 'true';  Write-Host ("    已切到 DUAL（$($c.Count) 处），重启 DSH 生效")   -ForegroundColor Green }
        default { exit 0 }
    }
} elseif ($Mode -eq 'single') {
    $c = Set-Mode -From 'true' -To 'false'
    Write-Host ("已切到 SINGLE（$($c.Count) 处），重启 DSH 生效") -ForegroundColor Yellow
} else {
    $c = Set-Mode -From 'false' -To 'true'
    Write-Host ("已切到 DUAL（$($c.Count) 处），重启 DSH 生效") -ForegroundColor Green
}

Write-Host ""
Show-Mode
