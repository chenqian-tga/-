[CmdletBinding()]
param()

function Test-HttpEndpoint {
  param([string]$Name, [string]$Url)

  try {
    $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 5
    return [PSCustomObject]@{ name = $Name; status = 'ok'; detail = "HTTP $($response.StatusCode)" }
  }
  catch {
    return [PSCustomObject]@{ name = $Name; status = 'failed'; detail = $_.Exception.Message }
  }
}

function Get-WslCommandResult {
  param([string[]]$Arguments)

  try {
    $output = & wsl.exe -d Ubuntu -u root -- @Arguments 2>$null
    if ($LASTEXITCODE -eq 0) { return ($output | Out-String).Trim() }
    return ''
  }
  catch {
    return ''
  }
}

$checks = @()
$checks += Test-HttpEndpoint -Name 'backend_8000' -Url 'http://127.0.0.1:8000/api/current-data'

$apiState = Get-WslCommandResult -Arguments @('systemctl', 'is-active', 'batteryops-api.service')
$checks += [PSCustomObject]@{
  name = 'batteryops_api_service'
  status = if ($apiState -eq 'active') { 'ok' } else { 'failed' }
  detail = if ($apiState) { $apiState } else { 'WSL BatteryOps API state unavailable' }
}

$apiListener = Get-WslCommandResult -Arguments @('sh', '-lc', "ss -ltn | grep -q ':18000 ' && echo listening")
$checks += [PSCustomObject]@{
  name = 'batteryops_api_wsl_18000'
  status = if ($apiListener -eq 'listening') { 'ok' } else { 'failed' }
  detail = if ($apiListener) { $apiListener } else { 'No WSL listener on 18000' }
}

$apiBridgeState = Get-WslCommandResult -Arguments @('docker', 'inspect', '-f', '{{.State.Running}}', 'batteryops-api-bridge')
$checks += [PSCustomObject]@{
  name = 'batteryops_api_bridge'
  status = if ($apiBridgeState -eq 'true') { 'ok' } else { 'failed' }
  detail = if ($apiBridgeState) { "running=$apiBridgeState" } else { 'API bridge container unavailable' }
}

$grafanaState = Get-WslCommandResult -Arguments @('systemctl', 'is-active', 'grafana-server')
$checks += [PSCustomObject]@{
  name = 'grafana_service'
  status = if ($grafanaState -eq 'active') { 'ok' } else { 'failed' }
  detail = if ($grafanaState) { $grafanaState } else { 'WSL Grafana state unavailable' }
}

$wslListener = Get-WslCommandResult -Arguments @('sh', '-lc', "ss -ltn | grep -q ':3000 ' && echo listening")
$checks += [PSCustomObject]@{
  name = 'grafana_wsl_3000'
  status = if ($wslListener -eq 'listening') { 'ok' } else { 'failed' }
  detail = if ($wslListener) { $wslListener } else { 'No WSL listener on 3000' }
}

$bridgeState = Get-WslCommandResult -Arguments @('docker', 'inspect', '-f', '{{.State.Running}}', 'batteryops-grafana-bridge')
$checks += [PSCustomObject]@{
  name = 'batteryops_grafana_bridge'
  status = if ($bridgeState -eq 'true') { 'ok' } else { 'failed' }
  detail = if ($bridgeState) { "running=$bridgeState" } else { 'Bridge container unavailable' }
}

$checks += Test-HttpEndpoint -Name 'frontend_3001' -Url 'http://127.0.0.1:3001/a/chenq-batteryops-app/operations'

$allKeepalives = @(Get-CimInstance Win32_Process -Filter "Name='wsl.exe'" -ErrorAction SilentlyContinue |
  Where-Object { $_.CommandLine -match 'sleep infinity' })
$keepaliveIds = @($allKeepalives | Select-Object -ExpandProperty ProcessId)
$keepalives = @($allKeepalives | Where-Object { $_.ParentProcessId -notin $keepaliveIds })
$checks += [PSCustomObject]@{
  name = 'keepalive_processes'
  status = if ($keepalives.Count -gt 0) { 'ok' } else { 'warning' }
  detail = "count=$($keepalives.Count)"
}

$checks | ConvertTo-Json -Depth 3
