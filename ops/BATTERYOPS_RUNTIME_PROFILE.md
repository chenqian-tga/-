# BatteryOps Runtime Profile

## Ownership

This file owns BatteryOps topology and durable project facts. It is not an incident log and must not contain current process IDs or one-time debugging conclusions.

## Locations

```text
Project: /opt/batteryops/app
Backend source: /opt/batteryops/app/backend
Backend service: batteryops-api.service
Backend Python: /opt/batteryops/venv (Python 3.13)
Backend data: /var/lib/batteryops/battery_operations.db
Plugin source: /opt/batteryops/app/grafana-plugin
Grafana plugin directory: /var/lib/grafana/plugins/chenq-batteryops-app
```

## Supported Local Topology

```text
WSL FastAPI system service: port 18000
Windows API entry: 127.0.0.1:8000 via batteryops-api-bridge
WSL Grafana system service: port 3000
Windows Grafana entry: 127.0.0.1:3001 via batteryops-grafana-bridge
```

Both bridge containers must bind only to `127.0.0.1`. Do not modify Windows firewall, global proxy, or `netsh portproxy` unless the user explicitly authorizes it.

When this desktop environment reclaims WSL despite running system services, a local development session may use one explicit `wsl.exe ... sleep infinity` process. This is a runtime aid, not a product dependency. See the matching incident case before diagnosing a new shutdown.

## Backend Runtime Contract

Run FastAPI only through the WSL `batteryops-api.service`; do not start a second Windows `uvicorn` on port `8000`.

- The service executes `/opt/batteryops/venv/bin/uvicorn` from `/opt/batteryops/app/backend`.
- `BATTERYOPS_DB_PATH` points runtime writes to `/var/lib/batteryops/battery_operations.db`.
- WSL port `18000` is internal. The browser-facing `127.0.0.1:8000` contract is preserved by `batteryops-api-bridge`.
- The current Fake PLC is not running in WSL. A refused `localhost:5020` connection must degrade to simulator data and must not be described as measured Modbus data.

## Plugin Build Contract

Build in WSL using Linux Node 22.22.1. Windows Node must not install or build the WSL plugin dependency tree.

After a successful build, synchronize `dist` to Grafana's plugin directory and restart the existing `grafana-server`. Do not start a second Grafana instance.

## Data Truth Contract

Current local runtime data is:

```text
data_source=simulator
data_quality=simulated
measurement_scope=aggregate
channel_data_available=false
```

Without real `channels`, no view or alert may claim a single-cell conclusion or a nonzero channel association.

## Product Boundary

Grafana OnCall comparison was intentionally cancelled. Do not restore its plugin, containers, service account, data, or comparison directory.

## Related Cases

- `docs/environment-cases/2026-07-20-wsl-idle-reclaim.md`
- `docs/environment-cases/2026-07-20-swc-abi.md`
- `docs/environment-cases/2026-07-20-browser-context.md`
