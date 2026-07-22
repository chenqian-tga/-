import React from 'react';
import { Button } from '@grafana/ui';
import {
  dataQualityLabel,
  dataSourceLabel,
  filterExceptions,
  formatDateTime,
  formatTime,
  formatValue,
  lifecycleLabel,
  metricEvidenceLabel,
  metricLevel,
  metricLevelLabel,
  metrics,
  roleLabels,
  type OperationsException,
} from '../../domain/operations';
import type { OperationsState } from '../../store/operationsStore';
import type { OperationsStyles } from './operationsStyles';

type Props = {
  state: OperationsState;
  styles: OperationsStyles;
  onSelectException: (id: string) => void;
};

function connectionLabel(connection: OperationsState['connection']) {
  return { connecting: '连接中', online: '实时在线', reconnecting: '正在重连', degraded: '降级采样' }[connection];
}

function ExceptionRow({
  exceptionItem,
  styles,
  onClick,
}: {
  exceptionItem: OperationsException;
  styles: OperationsStyles;
  onClick: () => void;
}) {
  return (
    <button
      className={`${styles.row} ${styles.rowButton}`}
      onClick={onClick}
      aria-label={`打开${exceptionItem.title}处置`}
    >
      <span>
        <b className={styles.exceptionName}>{exceptionItem.title}</b>
        <span className={styles.exceptionMeta}>
          {exceptionItem.scope} ·{' '}
          {exceptionItem.relatedChannel
            ? `关联 CH${String(exceptionItem.relatedChannel).padStart(2, '0')}`
            : '聚合范围'}{' '}
          · {formatTime(exceptionItem.latestSeen)}
        </span>
      </span>
      <span className={`${styles.status} ${styles[exceptionItem.severity]}`}>
        {lifecycleLabel(exceptionItem.lifecycle)}
      </span>
    </button>
  );
}

export function OverviewWorkspace({ state, styles, onSelectException }: Props) {
  const active = filterExceptions(state.exceptions, 'all', 'all').filter((item) => item.lifecycle !== 'closed');
  const criticalCount = active.filter((item) => item.severity === 'critical').length;
  const priority = active[0];
  const batch = state.payload?.batch;
  const equipment = state.payload?.equipment;
  const kpis = state.payload?.production_kpis;
  const evidenceBoundary = state.payload?.channel_data_available
    ? `${dataQualityLabel(state.payload)}，可继续下钻通道证据。`
    : `${dataQualityLabel(state.payload)}，当前不能定位到单个电芯。`;

  return (
    <section className={styles.content} aria-label="本班总览">
      {priority ? (
        <div className={`${styles.priority} ${styles.priorityCritical}`}>
          <div>
            <div className={`${styles.priorityTitle} ${styles[priority.severity]}`}>
              批次需要判断：{batch?.id ?? '当前批次'} · {priority.title}
            </div>
            <div className={styles.priorityDetail}>
              {batch?.recipe} · {equipment?.id} / {equipment?.station} ·{' '}
              {state.payload?.quality_disposition.label ?? '待质量复核'}
            </div>
          </div>
          <Button variant="secondary" icon="arrow-right" onClick={() => onSelectException(priority.id)}>
            进入处置
          </Button>
        </div>
      ) : (
        <div className={`${styles.priority} ${styles.priorityNormal}`}>
          <div>
            <div className={`${styles.priorityTitle} ${styles.normal}`}>当前没有待处理批次异常</div>
            <div className={styles.priorityDetail}>最近样本均在策略阈值内，批次仍按质量流程等待最终判定。</div>
          </div>
        </div>
      )}

      <div className={styles.grid4}>
        <article className={styles.statistic}>
          <div className={styles.statLabel}>活跃异常</div>
          <div className={styles.statValue}>{active.length} 项</div>
          <div className={styles.statDetail}>
            {criticalCount} 项严重 · {active.length - criticalCount} 项关注
          </div>
        </article>
        <article className={styles.statistic}>
          <div className={styles.statLabel}>暂缓放行</div>
          <div className={`${styles.statValue} ${styles.critical}`}>
            {kpis?.hold_batches ?? (state.payload?.quality_disposition.status === 'hold' ? 1 : 0)} 批
          </div>
          <div className={styles.statDetail}>{kpis?.review_batches ?? active.length} 批等待质量复核</div>
        </article>
        <article className={styles.statistic}>
          <div className={styles.statLabel}>数据可信度</div>
          <div
            className={`${styles.statValue} ${state.payload?.data_quality === 'measured' ? styles.normal : styles.attention}`}
          >
            {dataSourceLabel(state.payload)}
          </div>
          <div className={styles.statDetail}>
            {connectionLabel(state.connection)} · {dataQualityLabel(state.payload)}
          </div>
        </article>
        <article className={styles.statistic}>
          <div className={styles.statLabel}>当前批次</div>
          <div className={styles.statValue}>{batch?.id ?? '--'}</div>
          <div className={styles.statDetail}>
            {batch?.cell_count ?? '--'} 个电芯 · {batch?.stage ?? '--'}
          </div>
        </article>
      </div>

      <article className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <div className={styles.panelTitle}>本班策略指标</div>
            <div className={styles.panelSub}>当前聚合读数、证据等级与质量策略阈值。</div>
          </div>
          <span className={`${styles.status} ${state.connection === 'online' ? styles.normal : styles.attention}`}>
            {connectionLabel(state.connection)}
          </span>
        </div>
        <div className={styles.tableWrap}>
          <table className={styles.metricTable}>
            <thead>
              <tr>
                <th>指标</th>
                <th>当前值</th>
                <th>证据</th>
                <th>关注 / 严重线</th>
                <th>状态</th>
              </tr>
            </thead>
            <tbody>
              {metrics.map((metric) => {
                const value = state.payload?.[metric.key];
                const level = value === undefined ? 'normal' : metricLevel(metric, value);
                return (
                  <tr key={metric.key}>
                    <td>
                      <b>{metric.label}</b>
                      <small>{metric.detail}</small>
                    </td>
                    <td className={styles.metricValue}>
                      {formatValue(metric.key, value)} {value === undefined ? '' : metric.unit}
                    </td>
                    <td>{metricEvidenceLabel(state.payload, metric.key)}</td>
                    <td>
                      {metric.threshold[0]} / {metric.threshold[1]} {metric.unit}
                    </td>
                    <td>
                      <span className={`${styles.levelCell} ${styles[level]}`}>
                        <i />
                        {value === undefined ? '等待数据' : metricLevelLabel(level)}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </article>

      <div className={styles.split}>
        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <div className={styles.panelTitle}>批次与设备范围</div>
              <div className={styles.panelSub}>当前质量结论适用的生产上下文。</div>
            </div>
            <span className={`${styles.status} ${styles.attention}`}>
              {state.payload?.quality_disposition.label ?? '待质量复核'}
            </span>
          </div>
          <div className={styles.facts}>
            <div className={styles.fact}>
              <div className={styles.smallLabel}>批次</div>
              <div className={styles.smallValue}>{batch?.id ?? '--'}</div>
            </div>
            <div className={styles.fact}>
              <div className={styles.smallLabel}>配方</div>
              <div className={styles.smallValue}>{batch?.recipe ?? '--'}</div>
            </div>
            <div className={styles.fact}>
              <div className={styles.smallLabel}>设备 / 工位</div>
              <div className={styles.smallValue}>{equipment ? `${equipment.id} / ${equipment.station}` : '--'}</div>
            </div>
            <div className={styles.fact}>
              <div className={styles.smallLabel}>影响范围</div>
              <div className={styles.smallValue}>
                {state.payload?.quality_disposition.affected_cells ?? batch?.cell_count ?? '--'} 个电芯
              </div>
            </div>
            <div className={styles.fact}>
              <div className={styles.smallLabel}>批次开始</div>
              <div className={styles.smallValue}>{formatDateTime(batch?.started_at)}</div>
            </div>
            <div className={styles.fact}>
              <div className={styles.smallLabel}>责任角色</div>
              <div className={styles.smallValue}>
                {state.payload?.quality_disposition.owner_role
                  ? (roleLabels[state.payload.quality_disposition.owner_role as keyof typeof roleLabels] ??
                    state.payload.quality_disposition.owner_role)
                  : '待质量接手'}
              </div>
            </div>
          </div>
          <div className={styles.note}>{evidenceBoundary} 阈值命中只触发复核流程，不直接确认设备故障。</div>
        </article>

        <article className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <div className={styles.panelTitle}>优先处置队列</div>
              <div className={styles.panelSub}>严重级别优先，同级按首次发现时间排序。</div>
            </div>
            <span className={`${styles.status} ${active.length ? styles.attention : styles.normal}`}>
              {active.length} 项
            </span>
          </div>
          <div className={styles.list}>
            {active.length ? (
              active
                .slice(0, 6)
                .map((item) => (
                  <ExceptionRow
                    key={item.id}
                    exceptionItem={item}
                    styles={styles}
                    onClick={() => onSelectException(item.id)}
                  />
                ))
            ) : (
              <div className={styles.empty}>当前范围内没有活跃异常。</div>
            )}
          </div>
        </article>
      </div>

      <article className={styles.panel}>
        <div className={styles.panelHeader}>
          <div>
            <div className={styles.panelTitle}>关键事件</div>
            <div className={styles.panelSub}>策略检测、信号恢复与人工处置的服务端审计记录。</div>
          </div>
        </div>
        <div className={styles.list}>
          {state.activity.length ? (
            state.activity.slice(0, 7).map((item) => (
              <div className={styles.event} key={item.id}>
                <time dateTime={item.timestamp}>{formatTime(item.timestamp)}</time>
                <span className="eventKind">
                  {item.actorRole ? roleLabels[item.actorRole] : item.kind === 'system' ? '系统策略' : '人工操作'}
                </span>
                <span className="eventDetail">
                  <b>{item.title}</b> · {item.detail}
                </span>
              </div>
            ))
          ) : (
            <div className={styles.event}>
              <span>{formatTime(state.payload?.timestamp)}</span>
              <span className="eventKind">实时链路</span>
              <span className="eventDetail">等待审计事件；最近采样为 {formatDateTime(state.payload?.timestamp)}。</span>
            </div>
          )}
        </div>
      </article>
    </section>
  );
}
