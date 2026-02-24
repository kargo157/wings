#!/usr/bin/env bash
set -euo pipefail

if [[ ! -f package.json ]]; then
  echo "package.json not found. Run this script from a frontend project root."
  exit 1
fi

load_npm() {
  if command -v npm >/dev/null 2>&1; then
    return 0
  fi

  if [[ -s "${HOME}/.nvm/nvm.sh" ]]; then
    # shellcheck disable=SC1091
    . "${HOME}/.nvm/nvm.sh"
  fi

  command -v npm >/dev/null 2>&1
}

run_capture() {
  local name="$1"
  local cmd="$2"
  local raw_file="$3"
  local diag_file="$4"
  local status_file="$5"
  local status

  echo "[gate] ${cmd}"
  set +e
  eval "${cmd}" >"${raw_file}" 2>&1
  status=$?
  set -e

  grep -E " error |TS[0-9]+" "${raw_file}" | LC_ALL=C sort -u >"${diag_file}" || true
  printf "%s=%s\n" "${name}" "${status}" >"${status_file}"
}

if ! load_npm; then
  echo "npm not found. Install Node.js/npm or ensure nvm is available."
  exit 1
fi

update_baseline=false
if [[ "${1:-}" == "--update-baseline" ]]; then
  update_baseline=true
fi

mkdir -p qa/current qa/baseline

run_capture "lint_status" "npm run lint" "qa/current/lint.raw.txt" "qa/current/lint.diag.txt" "qa/current/lint.status"
run_capture "build_status" "npm run build" "qa/current/build.raw.txt" "qa/current/build.diag.txt" "qa/current/build.status"

if [[ "${update_baseline}" == "true" ]] || [[ ! -f qa/baseline/lint.diag.txt ]] || [[ ! -f qa/baseline/build.diag.txt ]]; then
  cp qa/current/lint.diag.txt qa/baseline/lint.diag.txt
  cp qa/current/build.diag.txt qa/baseline/build.diag.txt
  cp qa/current/lint.status qa/baseline/lint.status
  cp qa/current/build.status qa/baseline/build.status
  echo "[gate] baseline updated at qa/baseline"
  exit 0
fi

lint_status_diff=0
build_status_diff=0

comm -13 qa/baseline/lint.diag.txt qa/current/lint.diag.txt >/tmp/lint.added || true
comm -13 qa/baseline/build.diag.txt qa/current/build.diag.txt >/tmp/build.added || true
diff -u qa/baseline/lint.status qa/current/lint.status >/tmp/lint-status.diff || lint_status_diff=$?
diff -u qa/baseline/build.status qa/current/build.status >/tmp/build-status.diff || build_status_diff=$?

baseline_lint_status=$(cut -d= -f2 < qa/baseline/lint.status)
current_lint_status=$(cut -d= -f2 < qa/current/lint.status)
baseline_build_status=$(cut -d= -f2 < qa/baseline/build.status)
current_build_status=$(cut -d= -f2 < qa/current/build.status)

lint_regressed=0
build_regressed=0

if [[ "${baseline_lint_status}" -eq 0 && "${current_lint_status}" -ne 0 ]]; then
  lint_regressed=1
fi

if [[ "${baseline_build_status}" -eq 0 && "${current_build_status}" -ne 0 ]]; then
  build_regressed=1
fi

if [[ -s /tmp/lint.added ]] || [[ -s /tmp/build.added ]] || [[ ${lint_regressed} -ne 0 ]] || [[ ${build_regressed} -ne 0 ]]; then
  echo "[gate] regression detected against baseline"
  [[ ${lint_status_diff} -ne 0 ]] && { echo "--- lint status diff ---"; cat /tmp/lint-status.diff; }
  [[ ${build_status_diff} -ne 0 ]] && { echo "--- build status diff ---"; cat /tmp/build-status.diff; }
  [[ -s /tmp/lint.added ]] && { echo "--- new lint diagnostics ---"; cat /tmp/lint.added; }
  [[ -s /tmp/build.added ]] && { echo "--- new build diagnostics ---"; cat /tmp/build.added; }
  exit 1
fi

echo "[gate] no lint/build regression versus baseline"
