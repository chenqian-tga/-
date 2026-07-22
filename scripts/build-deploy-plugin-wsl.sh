#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(cd -- "${SCRIPT_DIR}/.." && pwd)"
SOURCE_DIR="${BATTERYOPS_PLUGIN_SOURCE:-${PROJECT_ROOT}/grafana-plugin}"
BUILD_DIR="${BATTERYOPS_PLUGIN_BUILD:-/opt/batteryops/grafana-plugin-build}"
DEPLOY_DIR="${BATTERYOPS_PLUGIN_DEPLOY:-/var/lib/grafana/plugins/chenq-batteryops-app/dist}"
NPM_VERSION="10.9.8"

if [[ ! -f "${SOURCE_DIR}/package-lock.json" ]]; then
  echo "BatteryOps plugin source was not found at ${SOURCE_DIR}" >&2
  exit 1
fi

mkdir -p "${BUILD_DIR}"
rsync -a --delete \
  --exclude node_modules \
  --exclude dist \
  "${SOURCE_DIR}/" "${BUILD_DIR}/"

cd "${BUILD_DIR}"
lock_hash="$(sha256sum package.json package-lock.json | sha256sum | cut -d ' ' -f 1)"
stamp_file="${BUILD_DIR}/node_modules/.batteryops-lock-hash"

if [[ ! -f "${stamp_file}" ]] || [[ "$(cat "${stamp_file}")" != "${lock_hash}" ]]; then
  corepack npm@"${NPM_VERSION}" ci
  printf '%s' "${lock_hash}" > "${stamp_file}"
fi

corepack npm@"${NPM_VERSION}" run typecheck
corepack npm@"${NPM_VERSION}" run test:ci
corepack npm@"${NPM_VERSION}" run lint -- --no-cache
corepack npm@"${NPM_VERSION}" run build

mkdir -p "${SOURCE_DIR}/dist" "${DEPLOY_DIR}"
rsync -a --delete "${BUILD_DIR}/dist/" "${SOURCE_DIR}/dist/"
rsync -a --delete "${BUILD_DIR}/dist/" "${DEPLOY_DIR}/"
chown -R grafana:grafana "${DEPLOY_DIR}"
systemctl restart grafana-server

echo "BatteryOps plugin built and deployed from ${BUILD_DIR}"
