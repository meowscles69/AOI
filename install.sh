#!/usr/bin/env bash
set -euo pipefail

AOI_VERSION="${AOI_VERSION:-latest}"
INSTALL_DIR="${AOI_INSTALL_DIR:-$HOME/.local/bin}"
REPO="aoi-ai/aoi"

# colors
RED='\033[0;31m'
GREEN='\033[0;32m'
CYAN='\033[0;36m'
DIM='\033[2m'
RESET='\033[0m'

echo -e "${CYAN}"
echo "  ┌  aoi installer"
echo "  │"
echo -e "${RESET}"

# check node
if ! command -v node &>/dev/null; then
  echo -e "${RED}✗ Node.js not found${RESET}"
  echo "  install Node.js 22+ from https://nodejs.org"
  exit 1
fi

NODE_MAJOR=$(node -e "process.stdout.write(process.versions.node.split('.')[0])")
if [ "$NODE_MAJOR" -lt 22 ]; then
  echo -e "${RED}✗ Node.js 22+ required (found v$(node --version))${RESET}"
  echo "  upgrade at https://nodejs.org"
  exit 1
fi

echo -e "  ${GREEN}✓${RESET} Node.js $(node --version)"

# check npm
if ! command -v npm &>/dev/null; then
  echo -e "${RED}✗ npm not found${RESET}"
  exit 1
fi

echo -e "  ${DIM}installing aoi...${RESET}"

npm install -g aoi 2>&1 | grep -v "^npm warn" || true

# verify
if command -v aoi &>/dev/null; then
  echo -e ""
  echo -e "  ${GREEN}✓${RESET} aoi installed"
  echo -e "  ${DIM}version: $(aoi --version 2>/dev/null || echo 'unknown')${RESET}"
  echo -e ""
  echo -e "  run ${CYAN}aoi${RESET} to get started"
  echo -e ""
else
  echo -e "${RED}✗ install failed — try: npm install -g aoi${RESET}"
  exit 1
fi
