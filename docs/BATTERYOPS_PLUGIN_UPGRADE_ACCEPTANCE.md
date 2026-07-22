# BatteryOps Grafana 插件升级验收

验收日期：2026-07-22

## 交付结果

本次升级把 BatteryOps Grafana app 从监控页面扩展为三工作区运行工作台：

- 本班总览：批次优先级、四项 KPI、六项策略指标、批次范围、处置队列和审计事件。
- 异常处置：严重度/生命周期筛选、角色权限、下一步状态迁移、处置说明、质量结论和关联审计。
- 诊断与追溯：六指标切换、30 秒/90 秒/全部窗口、窗口统计、阈值趋势、复核摘要和证据边界。

插件保留 Grafana 全局导航，不再注入隐藏宿主外壳的全局样式。当前 API 没有真实单体通道契约，旧的聚合值推算通道代码已经移除。

## 数据与权限契约

- 模拟、推导、缓存和实测使用独立标签。
- `channel_data_available=false` 时只显示聚合证据，不构造单体读数。
- 电流阈值判断和趋势统计统一使用绝对值。
- 前后端角色权限已经对齐：质量工程师可确认、处理、提交复核和关闭，但不能执行班组长负责的指派步骤。
- 质量复测、隔离和放行要求至少 4 个字符的质量依据，提交后写入 SQLite 审计记录。

## 自动化验证

### 插件

在 WSL `/opt/batteryops/grafana-plugin-build` 使用 Linux Node `22.22.1`、npm `10.9.8` 和现有 webpack：

| 检查 | 结果 |
| --- | --- |
| `npm run typecheck` | 通过 |
| Jest | `1` suite，`4` tests 通过 |
| ESLint | 通过；只有依赖包弃用提示 |
| webpack production build | 通过，`module.js` 约 `67.3 KiB` |
| Grafana 部署 | `dist` 已同步并重启 `grafana-server` |

### FastAPI

- `python -m unittest discover -s tests -v`：`7` 项通过。
- 新增验证：质量工程师可以关闭待复核异常，但不能执行指派。
- `batteryops-api.service` 已重启。

### 运行预检

`scripts/check-batteryops-runtime.ps1` 的 `9` 项检查全部为 `ok`：

- Windows `8000` API 入口和 `3001` Grafana 入口均为 HTTP 200。
- WSL FastAPI `18000`、Grafana `3000` 均在监听。
- FastAPI、Grafana、两个 bridge 和 WSL keepalive 均正常。

## 浏览器验收

通过 Playwright 对真实 Grafana 页面执行：

1. 总览加载，`GET http://127.0.0.1:8000/api/operations/snapshot` 返回 `200`。
2. 生命周期筛选把异常队列从 `3` 项收敛到 `1` 项。
3. 切换质量工程师后工作区保持不变；填写质量依据后三个质量动作从禁用变为可用。
4. 诊断指标从单体压差切换到最高温度，90 秒切换为 30 秒后样本从约 `88` 个收敛到 `31` 个。
5. 当前页面控制台 `0` error、`0` warning。
6. `824px` 和 `430x932` 视口均无页面水平溢出、元素越界或交互控件重叠。

视觉证据：

- `docs/screenshots/工作台桌面版.png`
- `docs/screenshots/工作台移动版.png`

## 构建复现

```powershell
wsl.exe -d Ubuntu -u root -- bash /opt/batteryops/app/scripts/build-deploy-plugin-wsl.sh
```

脚本按 `package.json` 和 `package-lock.json` 计算依赖哈希。锁文件未变化时复用 WSL `node_modules`，避免在 F 盘挂载目录反复创建依赖小文件。

## 未声称完成的生产条件

- Fake PLC 当前没有运行，FastAPI 按既有策略降级为模拟聚合数据。
- 未接入真实 PLC/BMS 寄存器、真实通道数据或生产告警阈值证据。
- 本次验收证明工作台、API、状态机、审计和部署流程有效，不证明某个真实电芯或设备故障。
