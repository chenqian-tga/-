import React, { useState } from 'react';
import { Button } from '@grafana/ui';
import {
  dataQualityLabel,
  dataSourceLabel,
  formatDateTime,
  formatTime,
  formatValue,
  lifecycleLabel,
  metricEvidenceLabel,
  metricLevel,
  metricLevelLabel,
  metrics,
  recommendationFor,
  roleLabels,
  type MetricKey,
} from '../../domain/operations';
import type { BatteryPayload } from '../../services/batteryApi';
import type { OperationsState } from '../../store/operationsStore';
import type { OperationsStyles } from './operationsStyles';

type Props = {
  state: OperationsState;
  styles: OperationsStyles;
  onSelectException: (id: string) => void;
};

type TrendWindow = '30s' | '90s' | 'all';

const chartBox = { width: 720, height: 240, left: 46, right: 18, top: 18, bottom: 30 };
const trendWindows: Array<{ key: TrendWindow; label: string; duration?: number }> = [
  { key: '30s', label: '30 秒', duration: 30_000 },
  { key: '90s', label: '90 秒', duration: 90_000 },
  { key: 'all', label: '全部' },
];

function chartValue(point: BatteryPayload, key: MetricKey) {
  const value = point[key] as number;
  return key === 'current' ? Math.abs(value) : value;
}

function chartPath(history: BatteryPayload[], key: MetricKey, min: number, max: number) {
  const { width, height, left, right, top, bottom } = chartBox;
  const span = Math.max(max - min, 0.001);
  const drawableWidth = width - left - right;
  const drawableHeight = height - top - bottom;
  return history
    .map((point, index) => {
      const value = chartValue(point, key);
      const x = left + (history.length === 1 ? drawableWidth : (index / (history.length - 1)) * drawableWidth);
      const y = top + (1 - Math.min(1, Math.max(0, (value - min) / span))) * drawableHeight;
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    })
    .join(' ');
}

function scaleY(value: number, min: number, max: number) {
  const { height, top, bottom } = chartBox;
  const span = Math.max(max - min, 0.001);
  return top + (1 - Math.min(1, Math.max(0, (value - min) / span))) * (height - top - bottom);
}

function filterHistory(history: BatteryPayload[], windowKey: TrendWindow) {
  const duration = trendWindows.find((item) => item.key === windowKey)?.duration;
  if (!duration || history.length < 2) {
    return history;
  }
  const latest = new Date(history[history.length - 1].timestamp).getTime();
  if (Number.isNaN(latest)) {
    return history;
  }
  const filtered = history.filter((item) => new Date(item.timestamp).getTime() >= latest - duration);
  return filtered.length ? filtered : history.slice(-1);
}

export function DiagnosticsWorkspace({ state, styles, onSelectException }: Props) {
  const initialException =
    state.exceptions.find((item) => item.id === state.selectedExceptionId) ??
    state.exceptions.find((item) => item.lifecycle !== 'closed');
  const [metricKey, setMetricKey] = useState<MetricKey>(initialException?.metric ?? 'max_temp');
  const [windowKey, setWindowKey] = useState<TrendWindow>('90s');
  const payload = state.payload;
  const allHistory = state.history.length ? state.history : payload ? [payload] : [];
  const history = filterHistory(allHistory, windowKey);
  const metric = metrics.find((item) => item.key === metricKey) ?? metrics[2];
  const relatedException = state.exceptions.find((item) => item.metric === metricKey && item.lifecycle !== 'closed');
  const currentRaw = payload?.[metricKey] ?? 0;
  const currentValue = metricKey === 'current' ? Math.abs(currentRaw) : currentRaw;
  const observedValues = history.map((item) => chartValue(item, metricKey));
  const minimum = observedValues.length ? Math.min(...observedValues) : currentValue;
  const maximum = observedValues.length ? Math.max(...observedValues) : currentValue;
  const average = observedValues.length
    ? observedValues.reduce((sum, value) => sum + value, 0) / observedValues.length
    : currentValue;
  const delta = observedValues.length > 1 ? observedValues[observedValues.length - 1] - observedValues[0] : 0;
  const observedMin = Math.min(minimum, metric.threshold[0]);
  const observedMax = Math.max(maximum, metric.threshold[1]);
  const padding = Math.max((observedMax - observedMin) * 0.12, metricKey === 'pressure' ? 0.03 : 1);
  const chartMin = Math.max(0, observedMin - padding);
  const chartMax = observedMax + padding;
  const attentionY = scaleY(metric.threshold[0], chartMin, chartMax);
  const criticalY = scaleY(metric.threshold[1], chartMin, chartMax);
  const level = metricLevel(metric, currentRaw);
  const condition =
    level === 'critical'
      ? '超过严重线，批次应暂缓放行并升级复核'
      : level === 'attention'
        ? '超过关注线，需要核对批次、配方和设备范围'
        : '当前值位于策略阈值内，等待人工复核结论';
  const clipId = `batch-chart-${payload?.batch.id ?? 'fallback'}-${metricKey}`;
  const relatedActivity = relatedException
    ? state.activity.filter((item) => item.alertId === relatedException.id).slice(0, 5)
    : [];

  if (!payload) {
    return (
      <section className={styles.content}>
        <article className={styles.panel}>
          <div className={styles.empty}>等待批次数据到达后再开始诊断。</div>
        </article>
      </section>
    );
  }

  return (
    <section className={styles.content} aria-label="诊断与追溯">
      <div className={styles.diagnosticHeader}>
        <div>
          <div className={styles.eyebrow}>BATCH EVIDENCE</div>
          <div className={styles.entityName}>{payload.batch.id}</div>
          <div className={styles.subtitle}>
            {payload.batch.recipe} · {payload.equipment.id} / {payload.equipment.station} · {payload.batch.stage}
          </div>
        </div>
        <div className={styles.detailStrip}>
          <span>
            影响范围 <b>{payload.quality_disposition.affected_cells ?? payload.batch.cell_count} 个电芯</b>
          </span>
          <span>
            质量处置 <b>{payload.quality_disposition.label}</b>
          </span>
          <span className={styles.attention}>
            {payload.measurement_scope === 'aggregate' ? '聚合证据' : '通道证据'}
          </span>
        </div>
      </div>

      <div className={styles.diagnosticControls}>
        <div className={styles.controlBlock}>
          <span className={styles.controlLabel}>诊断指标</span>
          <div className={styles.segmentGroup} role="group" aria-label="诊断指标">
            {metrics.map((item) => (
              <button
                key={item.key}
                className={`${styles.segmentButton} ${metricKey === item.key ? styles.segmentActive : ''}`}
                aria-pressed={metricKey === item.key}
                onClick={() => setMetricKey(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
        <div className={styles.controlBlock}>
          <span className={styles.controlLabel}>证据窗口</span>
          <div className={styles.segmentGroup} role="group" aria-label="证据窗口">
            {trendWindows.map((item) => (
              <button
                key={item.key}
                className={`${styles.segmentButton} ${windowKey === item.key ? styles.segmentActive : ''}`}
                aria-pressed={windowKey === item.key}
                onClick={() => setWindowKey(item.key)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {relatedException && (
        <div
          className={`${styles.priority} ${relatedException.severity === 'critical' ? styles.priorityCritical : ''}`}
        >
          <div>
            <div className={`${styles.priorityTitle} ${styles[relatedException.severity]}`}>
              关联异常：{relatedException.title}
            </div>
            <div className={styles.priorityDetail}>
              {lifecycleLabel(relatedException.lifecycle)} · 当前值 {formatValue(metricKey, currentRaw)} {metric.unit} ·
              用于质量复核，不直接判定单体损坏
            </div>
          </div>
          <Button variant="secondary" onClick={() => onSelectException(relatedException.id)}>
            返回处置
          </Button>
        </div>
      )}

      <div className={styles.statStrip}>
        <div className={styles.miniStat}>
          <span>当前值</span>
          <b className={styles[level]}>
            {formatValue(metricKey, currentRaw)} {metric.unit}
          </b>
          <small>{metricLevelLabel(level)}</small>
        </div>
        <div className={styles.miniStat}>
          <span>窗口均值</span>
          <b>
            {formatValue(metricKey, average)} {metric.unit}
          </b>
          <small>{history.length} 个样本</small>
        </div>
        <div className={styles.miniStat}>
          <span>窗口最小</span>
          <b>
            {formatValue(metricKey, minimum)} {metric.unit}
          </b>
          <small>{formatTime(history[0]?.timestamp)}</small>
        </div>
        <div className={styles.miniStat}>
          <span>窗口最大</span>
          <b>
            {formatValue(metricKey, maximum)} {metric.unit}
          </b>
          <small>{formatTime(history[history.length - 1]?.timestamp)}</small>
        </div>
        <div className={styles.miniStat}>
          <span>窗口变化</span>
          <b className={delta > 0 ? styles.attention : delta < 0 ? styles.normal : ''}>
            {delta > 0 ? '+' : ''}
            {formatValue(metricKey, delta)} {metric.unit}
          </b>
          <small>
            {formatTime(history[0]?.timestamp)} → {formatTime(history[history.length - 1]?.timestamp)}
          </small>
        </div>
      </div>

      <div className={styles.split}>
        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <div className={styles.panelTitle}>{metric.label}趋势</div>
              <div className={styles.panelSub}>持久化样本与质量策略阈值。</div>
            </div>
            <span className={`${styles.status} ${styles[level]}`}>{metricLevelLabel(level)}</span>
          </div>
          <div className={styles.readingBar}>
            <span className={styles.readingValue}>
              {formatValue(metricKey, currentRaw)} {metric.unit}
            </span>
            <span className={styles.readingMeta}>
              {metricEvidenceLabel(payload, metricKey)} · 关注线 {metric.threshold[0]} · 严重线 {metric.threshold[1]}{' '}
              {metric.unit}
              <br />
              {condition}
            </span>
          </div>
          <div className={styles.trend}>
            <svg
              className={styles.trendSvg}
              viewBox={`0 0 ${chartBox.width} ${chartBox.height}`}
              role="img"
              aria-label={`${metric.label}趋势，包含关注和严重阈值`}
            >
              <defs>
                <clipPath id={clipId}>
                  <rect
                    x={chartBox.left}
                    y={chartBox.top}
                    width={chartBox.width - chartBox.left - chartBox.right}
                    height={chartBox.height - chartBox.top - chartBox.bottom}
                  />
                </clipPath>
              </defs>
              <line
                x1={chartBox.left}
                x2={chartBox.width - chartBox.right}
                y1={chartBox.top}
                y2={chartBox.top}
                className={styles.gridLine}
              />
              <line
                x1={chartBox.left}
                x2={chartBox.width - chartBox.right}
                y1={(chartBox.top + chartBox.height - chartBox.bottom) / 2}
                y2={(chartBox.top + chartBox.height - chartBox.bottom) / 2}
                className={styles.gridLine}
              />
              <line
                x1={chartBox.left}
                x2={chartBox.width - chartBox.right}
                y1={chartBox.height - chartBox.bottom}
                y2={chartBox.height - chartBox.bottom}
                className={styles.gridLine}
              />
              <line
                x1={chartBox.left}
                x2={chartBox.width - chartBox.right}
                y1={attentionY}
                y2={attentionY}
                className={styles.attentionLine}
              />
              <line
                x1={chartBox.left}
                x2={chartBox.width - chartBox.right}
                y1={criticalY}
                y2={criticalY}
                className={styles.criticalLine}
              />
              <g clipPath={`url(#${clipId})`}>
                <path
                  d={chartPath(history, metricKey, chartMin, chartMax)}
                  className={`${styles.focusedLine} ${level === 'critical' ? styles.focusedCritical : level === 'attention' ? styles.focusedAttention : ''}`}
                />
              </g>
              <text x="2" y={chartBox.top + 4} className={styles.axisText}>
                {chartMax.toFixed(metricKey === 'pressure' ? 2 : 0)}
              </text>
              <text x="2" y={chartBox.height - chartBox.bottom + 4} className={styles.axisText}>
                {chartMin.toFixed(metricKey === 'pressure' ? 2 : 0)}
              </text>
              <text
                x={chartBox.width - chartBox.right - 4}
                y={attentionY - 5}
                textAnchor="end"
                className={styles.axisText}
              >
                关注线 {metric.threshold[0]}
              </text>
              <text
                x={chartBox.width - chartBox.right - 4}
                y={criticalY - 5}
                textAnchor="end"
                className={styles.axisText}
              >
                严重线 {metric.threshold[1]}
              </text>
              <text x={chartBox.left} y={chartBox.height - 8} className={styles.axisText}>
                {formatTime(history[0]?.timestamp)}
              </text>
              <text
                x={chartBox.width - chartBox.right}
                y={chartBox.height - 8}
                textAnchor="end"
                className={styles.axisText}
              >
                {formatTime(history[history.length - 1]?.timestamp)}
              </text>
            </svg>
          </div>
          <div className={styles.trendCaption}>
            <span>
              {history.length} 个样本 · {formatDateTime(history[0]?.timestamp)} 至{' '}
              {formatDateTime(history[history.length - 1]?.timestamp)}
            </span>
            <span>{metricEvidenceLabel(payload, metricKey)}</span>
          </div>
        </article>

        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <div className={styles.panelTitle}>质量复核摘要</div>
              <div className={styles.panelSub}>{condition}</div>
            </div>
          </div>
          <div className={styles.nextAction}>
            <div className={styles.nextActionTitle}>{recommendationFor(relatedException)}</div>
            <div className={styles.muted}>
              {relatedException ? `关联状态：${lifecycleLabel(relatedException.lifecycle)}` : '当前指标没有活跃异常。'}
            </div>
            {relatedException && (
              <Button variant="primary" onClick={() => onSelectException(relatedException.id)}>
                进入异常处置
              </Button>
            )}
          </div>
          <div className={styles.facts}>
            <div className={styles.fact}>
              <div className={styles.smallLabel}>批次配方</div>
              <div className={styles.smallValue}>{payload.batch.recipe}</div>
            </div>
            <div className={styles.fact}>
              <div className={styles.smallLabel}>设备工位</div>
              <div className={styles.smallValue}>
                {payload.equipment.id} / {payload.equipment.station}
              </div>
            </div>
            <div className={styles.fact}>
              <div className={styles.smallLabel}>证据来源</div>
              <div className={styles.smallValue}>{dataSourceLabel(payload)}</div>
            </div>
            <div className={styles.fact}>
              <div className={styles.smallLabel}>数据范围</div>
              <div className={styles.smallValue}>{dataQualityLabel(payload)}</div>
            </div>
          </div>
          <div className={styles.sectionDivider} />
          <div className={styles.smallLabel}>关联审计事件</div>
          <div className={styles.compactList}>
            {relatedActivity.length ? (
              relatedActivity.map((item) => (
                <div key={item.id}>
                  <time dateTime={item.timestamp}>{formatTime(item.timestamp)}</time>
                  <span>
                    {item.actorRole ? roleLabels[item.actorRole] : '系统策略'} · {item.title}
                  </span>
                </div>
              ))
            ) : (
              <div className={styles.muted}>当前指标尚无关联事件。</div>
            )}
          </div>
        </article>
      </div>

      <article className={styles.boundaryBar}>
        <b>证据边界</b>
        <span>
          {dataSourceLabel(payload)} · {dataQualityLabel(payload)} · {metricEvidenceLabel(payload, metricKey)}。
        </span>
        <span>
          {payload.channel_data_available
            ? '当前响应声明存在通道数据。'
            : '当前没有真实单体通道寄存器，不能定位或判定单个电芯损坏。'}
        </span>
      </article>
    </section>
  );
}
