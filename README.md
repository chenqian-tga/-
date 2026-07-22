# 电池运行与异常处置工作台

面向电池生产现场的运行工作台，由 FastAPI 后端和 Grafana App Plugin 组成。系统覆盖本班总览、异常处置、质量结论、诊断追溯和审计记录，并明确区分实测、模拟、推导和缓存数据。

![工作台桌面版](docs/screenshots/工作台桌面版.png)

## 当前能力

- 本班总览：批次状态、生产 KPI、策略指标、异常队列和审计事件。
- 异常闭环：按角色执行确认、指派、处理、复核和关闭，并由后端校验权限。
- 质量处置：复测、隔离和放行结论持久化到 SQLite。
- 诊断追溯：指标切换、时间窗口、趋势阈值和关联审计。
- 弹性运行：Modbus 不可用时降级到模拟聚合数据，不伪造单体通道结果。

> 当前仓库默认使用模拟聚合数据。接入真实 PLC/BMS、生产阈值和单体通道契约之前，本项目不能作为真实设备故障结论的唯一依据。

## 项目结构

```text
backend/          FastAPI、WebSocket、SQLite 状态机和测试
grafana-plugin/   React/TypeScript Grafana App Plugin
scripts/          WSL 构建部署与运行预检
ops/              systemd 模板和运行拓扑说明
docs/             升级方案、验收结果、环境案例和截图
```

## 本地验证

后端需要 Python 3.13：

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python -m unittest discover -s tests -v
uvicorn main:app --host 0.0.0.0 --port 18000
```

插件需要 Linux Node.js 22 和 npm 10.9.8。包含原生依赖的 `node_modules` 不应在 Windows Node 与 WSL Node 之间混用：

```bash
cd grafana-plugin
corepack npm@10.9.8 ci
corepack npm@10.9.8 run typecheck
corepack npm@10.9.8 run test:ci
corepack npm@10.9.8 run lint -- --no-cache
corepack npm@10.9.8 run build
```

## WSL 部署

1. 将项目部署到 `/opt/batteryops/app`，在 `/opt/batteryops/venv` 创建后端虚拟环境。
2. 创建 `batteryops` 系统用户和可写的 `/var/lib/batteryops` 数据目录。
3. 安装 [ops/systemd/batteryops-api.service](ops/systemd/batteryops-api.service)，执行 `systemctl daemon-reload && systemctl enable --now batteryops-api.service`。
4. 在 Grafana 中允许未签名插件 `chenq-batteryops-app`，安装 [grafana-plugin/provisioning/plugins/apps.yaml](grafana-plugin/provisioning/plugins/apps.yaml)。
5. 以具有 Grafana 插件目录写权限的用户运行：

```bash
sudo bash scripts/build-deploy-plugin-wsl.sh
```

默认运行拓扑、端口和 Windows 浏览器桥接约定见 [ops/BATTERYOPS_RUNTIME_PROFILE.md](ops/BATTERYOPS_RUNTIME_PROFILE.md)。

## 文档

- [升级方案](docs/BATTERYOPS_PLUGIN_UPGRADE_PLAN.md)
- [升级验收](docs/BATTERYOPS_PLUGIN_UPGRADE_ACCEPTANCE.md)
- [运行环境案例](docs/environment-cases/)

## 许可证

[Apache License 2.0](LICENSE)
