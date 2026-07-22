# WSL Idle Reclaim

## Symptom

BatteryOps was reachable, then Windows `127.0.0.1:3001` returned `ERR_CONNECTION_REFUSED` after a short idle period.

## Scope

Windows host, WSL2 Ubuntu, systemd Grafana, Docker-published local bridge.

## Evidence

- `grafana-server` restart count was zero.
- The bridge container restart count was zero.
- `journalctl --list-boots` showed repeated WSL boots.
- The previous boot log contained `systemctl poweroff` and Docker `daemonShuttingDown=true`.

## Rejected Hypotheses

- Grafana process crash.
- Bridge container crash.
- BatteryOps plugin code failure.

## Confirmed Cause

The WSL instance lifecycle ended, taking system services and Docker port publishing down with it.

## Repair

Keep one explicit WSL foreground process only for the active local development session. Use the supported local bridge for the Windows entry point.

## Acceptance Check

After more than 60 seconds without a diagnostic WSL command, `http://127.0.0.1:3001/a/chenq-batteryops-app/operations` still returns HTTP 200.

## Extracted Rule

Classify WSL lifecycle separately from service restart state before changing application code.
