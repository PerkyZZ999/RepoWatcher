#!/usr/bin/env bash

# ==============================================================================
# RepoWatcher Workspace Dev Server Runner
# ==============================================================================
# Renders colored logs and manages development servers concurrently under one session.
# Supports QA Test Mode via the '--qa' command line flag.

set -euo pipefail

# ANSI color codes for premium developer terminal feedback
BG_BLACK="\033[40m"
FG_JADE="\033[38;2;76;166;121m"
FG_COPPER="\033;2;217;141;91m"
FG_WHITE="\033[37m"
FG_SAGE="\033[38;2;138;154;134m"
FG_COPPER_TEXT="\033[38;2;217;141;91m"
STYLE_BOLD="\033[1m"
STYLE_RESET="\033[0m"

log_info() {
  echo -e "${FG_SAGE}[INFO]${STYLE_RESET} $1"
}

log_success() {
  echo -e "${FG_JADE}${STYLE_BOLD}[SUCCESS]${STYLE_RESET} $1"
}

log_warning() {
  echo -e "${FG_COPPER_TEXT}${STYLE_BOLD}[WARNING]${STYLE_RESET} $1"
}

# 1. Dependency checks
if ! command -v bun &> /dev/null; then
  log_warning "Bun runtime could not be located on this path. Please install Bun: https://bun.sh"
  exit 1
fi

# 2. Parse command arguments
QA_MODE=false
ENV_MODE=""

for arg in "$@"; do
  case "$arg" in
    --qa)
      QA_MODE=true
      ;;
    --dev)
      ENV_MODE="dev"
      ;;
    --prod)
      ENV_MODE="prod"
      ;;
  esac
done

# 3. Apply active environment profiles
if [ "$ENV_MODE" = "dev" ]; then
  if [ -f ".env.development" ]; then
    log_info "Applying ${FG_JADE}.env.development${STYLE_RESET} configuration to .env..."
    cp .env.development .env
  else
    log_warning ".env.development file not found. Keeping existing .env configuration."
  fi
elif [ "$ENV_MODE" = "prod" ]; then
  if [ -f ".env.production" ]; then
    log_info "Applying ${FG_COPPER_TEXT}.env.production${STYLE_RESET} configuration to .env..."
    cp .env.production .env
  else
    log_warning ".env.production file not found. Keeping existing .env configuration."
  fi
elif [ ! -f ".env" ]; then
  if [ -f ".env.development" ]; then
    log_info "No active .env file detected. Defaulting to ${FG_JADE}.env.development${STYLE_RESET} configuration..."
    cp .env.development .env
  fi
fi

# Ensure workspace packages have access to the active environment variables
if [ -f ".env" ]; then
  cp .env apps/api/.env
  cp .env packages/db/.env
fi

# 4. Trigger Workspace Launch
echo -e "${FG_JADE}${STYLE_BOLD}👁️  REPO_WATCHER WORKSPACE DEV SUITE${STYLE_RESET}"
echo -e "${FG_SAGE}================================================================${STYLE_RESET}"

if [ "$QA_MODE" = "true" ]; then
  log_info "Initializing development servers in ${FG_COPPER_TEXT}QA Test Mode${STYLE_RESET}..."
  log_info "Simulated edge auth pipelines enabled. QA session cookies active."
  
  # Run dev workspace with QA_TEST_MODE environment variable
  export QA_TEST_MODE=true
  exec bun run dev
else
  log_info "Initializing development servers in standard Production/Dev Mode..."
  log_info "BetterAuth GitHub OAuth authorization required."
  
  # Run standard dev workspace
  exec bun run dev
fi
