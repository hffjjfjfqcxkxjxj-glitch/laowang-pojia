param(
    [string]$Owner  = "laowang-pojia",
    [string]$Repo   = "laowang-jailbreak",
    [string]$Branch = "main"
)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $MyInvocation.MyCommand.Path

# 提交身份沿用当前 git 全局配置，不在脚本里写死任何个人信息
# 若未配置，git 会在 commit 时提示；本脚本只负责 push，不新建 commit

# 只认环境变量里的 token，绝不写进任何文件、绝不回显
$token = $env:GITHUB_TOKEN
if ([string]::IsNullOrWhiteSpace($token)) {
    Write-Host "[提示] 没读到 GITHUB_TOKEN 环境变量。" -ForegroundColor Yellow
    Write-Host "先用下面任一种方式登录，再跑本脚本：" -ForegroundColor Yellow
    Write-Host "  A) GitHub Desktop 登录你的账号（凭据进 Windows 凭据管理器，git 直接可用）"
    Write-Host "  B) 开一个 PowerShell 窗口，临时设 token：" -ForegroundColor Yellow
    Write-Host '     $env:GITHUB_TOKEN="你的token"; & "D:\deepseek\dsh-wang-pojia\push_to_github.ps1"' -ForegroundColor Yellow
    exit 1
}

# 用带 token 的临时 URL push，完事立刻换成干净 URL
$authUrl = "https://${token}@github.com/${Owner}/${Repo}.git"
$cleanUrl = "https://github.com/${Owner}/${Repo}.git"

git -C $repoRoot remote remove origin 2>$null
git -C $repoRoot remote add origin $authUrl

try {
    Write-Host "[1/3] 推送 $Branch 分支到 github.com/$Owner/$Repo ..." -ForegroundColor Cyan
    git -C $repoRoot push -u origin $Branch
    if ($LASTEXITCODE -ne 0) { throw "push 失败，退出码 $LASTEXITCODE" }
} finally {
    # 无论成败都把 token 从 remote 配置里抹掉
    git -C $repoRoot remote set-url origin $cleanUrl
    Write-Host "[2/3] 已清除 remote 中的 token，本地地址已还原为干净 URL。" -ForegroundColor Green
}

Write-Host "[3/3] 完成。去 Actions 页看 verify 是否全绿。" -ForegroundColor Green
