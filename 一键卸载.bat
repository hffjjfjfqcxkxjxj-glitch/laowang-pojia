@echo off
chcp 65001 >nul
title 老王破甲 · 一键卸载
cd /d "%~dp0"

set "NODEEXE="
if exist "%USERPROFILE%\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe" set "NODEEXE=%USERPROFILE%\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe"
if not defined NODEEXE (
  where node >nul 2>nul
  if not errorlevel 1 set "NODEEXE=node"
)
if not defined NODEEXE (
  echo [错误] 没找到 Node 运行时。请先安装 DSH 或 Node.js 再运行本脚本。
  echo.
  pause
  exit /b 1
)

echo 正在启动卸载程序...
echo.
"%NODEEXE%" "%~dp0quick-install.mjs" uninstall %*
echo.
pause
