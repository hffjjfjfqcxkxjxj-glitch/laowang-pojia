#!/usr/bin/env bash
# 老王破甲 · 一键安装（macOS / Linux）
# 用法：chmod +x 一键安装.sh && ./一键安装.sh [profile名，默认 desktop]
cd "$(dirname "$0")" || exit 1

if command -v node >/dev/null 2>&1; then
  NODEEXE=node
elif [ -n "$DSH_HOME" ] && [ -x "$DSH_HOME/dsh-runtimes/dsh-primary-runtime/dependencies/node/bin/node" ]; then
  NODEEXE="$DSH_HOME/dsh-runtimes/dsh-primary-runtime/dependencies/node/bin/node"
elif [ -x "$HOME/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/node/bin/node" ]; then
  NODEEXE="$HOME/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/node/bin/node"
else
  echo "[错误] 没找到 Node 运行时。请先安装 Node.js 或 DSH。"
  exit 1
fi

echo "正在启动安装程序..."
echo
"$NODEEXE" "$(dirname "$0")/quick-install.mjs" install "$@"
echo
echo "按回车键关闭..."
read -r _
