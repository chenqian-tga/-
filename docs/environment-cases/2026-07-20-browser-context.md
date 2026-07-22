# Browser Network Context Isolation

## Symptom

Codex automation browser reported `ERR_CONNECTION_REFUSED` while Windows-host `Invoke-WebRequest` returned HTTP 200 for the same BatteryOps route.

## Scope

Codex/Playwright automation browser, Windows host networking, WSL Grafana, and local bridge.

## Evidence

- Windows-host HTTP request to the BatteryOps route returned 200.
- Automation browser could not reach the same loopback or WSL route.
- Service and bridge checks remained healthy.

## Rejected Hypotheses

- Plugin bundle failure.
- Grafana process failure.
- Backend data endpoint failure.

## Confirmed Cause

The automation browser used a network context that did not share the Windows host loopback path.

## Repair

Use Windows-host HTTP checks for service availability and a real Chrome session for user-facing verification. Treat automation-browser failure as a separate boundary until proven otherwise.

## Acceptance Check

Windows-host route check returns HTTP 200 and the real browser renders the expected page.

## Extracted Rule

`127.0.0.1` identifies a network namespace, not universally the same machine.
