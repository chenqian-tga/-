import React, { useState } from 'react';
import { Button } from '@grafana/ui';
import {
  dispositionLabels,
  filterExceptions,
  formatDateTime,
  formatValue,
  lifecycleFilterLabels,
  lifecycleLabel,
  metricEvidenceLabel,
  recommendationFor,
  roleLabels,
  rolesForTransition,
  severityFilterLabels,
  type ExceptionLifecycle,
  type ExceptionLifecycleFilter,
  type ExceptionSeverityFilter,
} from '../../domain/operations';
import type { OperationsState } from '../../store/operationsStore';
import type { OperationsStyles } from './operationsStyles';

type Props = {
  state: OperationsState;
  styles: OperationsStyles;
  onSelect: (id: string) => void;
  onTransition: (id: string, lifecycle: ExceptionLifecycle, action: string, note?: string) => Promise<void>;
  onDiagnose: () => void;
  onDisposition: (status: string, note: string) => Promise<void>;
};

const nextSteps: Record<
  ExceptionLifecycle,
  { lifecycle: ExceptionLifecycle; label: string; action: string; instruction: string } | undefined
> = {
  detected: {
    lifecycle: 'acknowledged',
    label: '确认并接手',
    action: '确认异常',
    instruction: '确认现场读数、批次和设备范围',
  },
  acknowledged: {
    lifecycle: 'assigned',
    label: '登记负责人',
    action: '指派处理人',
    instruction: '登记本班处理责任并进入处置',
  },
  assigned: {
    lifecycle: 'in_progress',
    label: '开始处置',
    action: '开始处置',
    instruction: '按建议核查设备、工艺和批次证据',
  },
  in_progress: {
    lifecycle: 'pending_review',
    label: '提交复核',
    action: '提交复核',
    instruction: '记录处置结果并提交质量复核',
  },
  pending_review: {
    lifecycle: 'closed',
    label: '复核并关闭',
    action: '关闭异常',
    instruction: '确认信号稳定且质量结论已经形成',
  },
  closed: undefined,
};

const severityFilters: ExceptionSeverityFilter[] = ['all', 'critical', 'attention'];
const lifecycleFilters: ExceptionLifecycleFilter[] = ['all', 'new', 'working', 'review', 'closed'];

export function ExceptionWorkspace({ state, styles, onSelect, onTransition, onDiagnose, onDisposition }: Props) {
  const [severityFilter, setSeverityFilter] = useState<ExceptionSeverityFilter>('all');
  const [lifecycleFilter, setLifecycleFilter] = useState<ExceptionLifecycleFilter>('all');
  const [actionNote, setActionNote] = useState('');
  const [qualityNote, setQualityNote] = useState('');
  const items = filterExceptions(state.exceptions, severityFilter, lifecycleFilter);
  const selected = items.find((item) => item.id === state.selectedExceptionId) ?? items[0];
  const nextStep = selected ? nextSteps[selected.lifecycle] : undefined;
  const batch = state.payload?.batch;
  const equipment = state.payload?.equipment;
  const pendingAlert = selected ? state.pendingAction === `alert:${selected.id}` : false;
  const pendingBatch = state.pendingAction === `batch:${batch?.id}`;
  const relevantActivity = selected
    ? state.activity.filter((item) => item.alertId === selected.id || item.alertId === `batch-${batch?.id}`)
    : [];
  const transitionRoles = nextStep ? rolesForTransition(nextStep.lifecycle) : [];
  const canTransition = nextStep ? transitionRoles.includes(state.role) : false;

  return (
    <section className={styles.content} aria-label="异常处置">
      <div className={styles.filterBar}>
        <div className={styles.filterGroup} role="group" aria-label="严重度筛选">
          {severityFilters.map((filter) => (
            <button
              key={filter}
              className={`${styles.filterButton} ${severityFilter === filter ? styles.filterActive : ''}`}
              aria-pressed={severityFilter === filter}
              onClick={() => setSeverityFilter(filter)}
            >
              {severityFilterLabels[filter]}
              {filter === 'all'
                ? ` ${state.exceptions.length}`
                : ` ${state.exceptions.filter((item) => item.severity === filter).length}`}
            </button>
          ))}
        </div>
        <div className={styles.filterGroup} role="group" aria-label="生命周期筛选">
          {lifecycleFilters.map((filter) => (
            <button
              key={filter}
              className={`${styles.filterButton} ${lifecycleFilter === filter ? styles.filterActive : ''}`}
              aria-pressed={lifecycleFilter === filter}
              onClick={() => setLifecycleFilter(filter)}
            >
              {lifecycleFilterLabels[filter]}
            </button>
          ))}
        </div>
      </div>

      {selected ? (
        <>
          <div
            className={`${styles.priority} ${selected.lifecycle === 'closed' ? styles.priorityNormal : selected.severity === 'critical' ? styles.priorityCritical : ''}`}
          >
            <div>
              <div
                className={`${styles.priorityTitle} ${selected.lifecycle === 'closed' ? styles.normal : styles[selected.severity]}`}
              >
                {selected.lifecycle === 'closed'
                  ? '已完成复核'
                  : selected.severity === 'critical'
                    ? '暂缓放行'
                    : '需要质量复核'}
                ：{batch?.id ?? '当前批次'}
              </div>
              <div className={styles.priorityDetail}>
                {batch?.recipe} · {equipment?.id} / {equipment?.station} · {selected.title}
              </div>
            </div>
            <span
              className={`${styles.status} ${selected.lifecycle === 'closed' ? styles.normal : styles[selected.severity]}`}
            >
              {lifecycleLabel(selected.lifecycle)}
            </span>
          </div>

          <div className={styles.queue}>
            <article className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <div className={styles.panelTitle}>处置队列</div>
                  <div className={styles.panelSub}>严重级别优先，同级按首次发现时间排序。</div>
                </div>
                <span className={styles.smallLabel}>{items.length} MATCHED</span>
              </div>
              <div className={styles.list}>
                {items.map((item) => (
                  <button
                    key={item.id}
                    className={`${styles.queueItem} ${selected.id === item.id ? styles.queueItemActive : ''}`}
                    aria-current={selected.id === item.id}
                    onClick={() => onSelect(item.id)}
                  >
                    <div className={styles.queueItemTop}>
                      <b className={styles.exceptionName}>{item.title}</b>
                      <span
                        className={`${styles.status} ${item.lifecycle === 'closed' ? styles.normal : styles[item.severity]}`}
                      >
                        {lifecycleLabel(item.lifecycle)}
                      </span>
                    </div>
                    <div className={styles.exceptionMeta}>
                      <span className={styles[item.severity]}>{item.severity === 'critical' ? '严重' : '关注'}</span> ·{' '}
                      {item.scope} · {formatDateTime(item.firstSeen)}
                    </div>
                  </button>
                ))}
              </div>
            </article>

            <article className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <div className={styles.panelTitle}>{selected.title}</div>
                  <div className={styles.panelSub}>
                    {batch?.id} · {batch?.recipe} · {equipment?.id} / {equipment?.station}
                  </div>
                </div>
                <span className={`${styles.status} ${styles[selected.severity]}`}>
                  {formatValue(selected.metric, selected.value)} {selected.unit}
                </span>
              </div>
              <div className={styles.facts}>
                <div className={styles.fact}>
                  <div className={styles.smallLabel}>证据等级</div>
                  <div className={styles.smallValue}>{metricEvidenceLabel(state.payload, selected.metric)}</div>
                </div>
                <div className={styles.fact}>
                  <div className={styles.smallLabel}>策略阈值</div>
                  <div className={styles.smallValue}>
                    {selected.threshold[0]} / {selected.threshold[1]} {selected.unit}
                  </div>
                </div>
                <div className={styles.fact}>
                  <div className={styles.smallLabel}>首次发现</div>
                  <div className={styles.smallValue}>{formatDateTime(selected.firstSeen)}</div>
                </div>
                <div className={styles.fact}>
                  <div className={styles.smallLabel}>最近刷新</div>
                  <div className={styles.smallValue}>{formatDateTime(selected.latestSeen)}</div>
                </div>
                <div className={styles.fact}>
                  <div className={styles.smallLabel}>处理责任</div>
                  <div className={styles.smallValue}>
                    {selected.ownerRole ? roleLabels[selected.ownerRole] : '待指派'}
                  </div>
                </div>
                <div className={styles.fact}>
                  <div className={styles.smallLabel}>质量处置</div>
                  <div className={styles.smallValue}>{state.payload?.quality_disposition.label ?? '待质量复核'}</div>
                </div>
                <div className={styles.fact}>
                  <div className={styles.smallLabel}>影响范围</div>
                  <div className={styles.smallValue}>
                    {state.payload?.quality_disposition.affected_cells ?? batch?.cell_count ?? '--'} 个电芯
                  </div>
                </div>
              </div>
              <div className={styles.note}>{recommendationFor(selected)}</div>
              <div className={styles.inlineActions}>
                <Button variant="secondary" icon="chart-line" onClick={onDiagnose}>
                  查看诊断证据
                </Button>
              </div>
            </article>

            <article className={styles.panel}>
              <div className={styles.panelHeader}>
                <div>
                  <div className={styles.panelTitle}>下一步处置</div>
                  <div className={styles.panelSub}>当前工作角色：{roleLabels[state.role]}</div>
                </div>
              </div>
              {nextStep ? (
                <div className={styles.actionList}>
                  <div className={styles.nextAction}>
                    <div className={styles.nextActionTitle}>{nextStep.instruction}</div>
                    <div className={styles.muted}>
                      {lifecycleLabel(selected.lifecycle)} → {lifecycleLabel(nextStep.lifecycle)}
                    </div>
                  </div>
                  <label className={styles.formLabel} htmlFor="exception-action-note">
                    处置说明
                  </label>
                  <textarea
                    id="exception-action-note"
                    className={styles.textarea}
                    value={actionNote}
                    onChange={(event) => setActionNote(event.currentTarget.value)}
                    placeholder="现场核查、责任人或复核依据"
                    rows={3}
                  />
                  {canTransition ? (
                    <Button
                      variant="primary"
                      disabled={pendingAlert}
                      onClick={() => void onTransition(selected.id, nextStep.lifecycle, nextStep.action, actionNote)}
                    >
                      {pendingAlert ? '提交中...' : nextStep.label}
                    </Button>
                  ) : (
                    <div className={styles.permissionNotice}>
                      该步骤由 {transitionRoles.map((role) => roleLabels[role]).join('、')} 执行。
                    </div>
                  )}
                </div>
              ) : (
                <div className={styles.empty}>该异常已经关闭。</div>
              )}

              <div className={styles.sectionDivider} />
              <div className={styles.panelHeader}>
                <div>
                  <div className={styles.panelTitle}>批次质量处置</div>
                  <div className={styles.panelSub}>
                    当前结论：{state.payload?.quality_disposition.label ?? '待质量复核'}
                  </div>
                </div>
              </div>
              {state.role === 'quality_engineer' ? (
                <div className={styles.actionList}>
                  <label className={styles.formLabel} htmlFor="quality-disposition-note">
                    质量结论依据
                  </label>
                  <textarea
                    id="quality-disposition-note"
                    className={styles.textarea}
                    value={qualityNote}
                    onChange={(event) => setQualityNote(event.currentTarget.value)}
                    placeholder="复测结果、隔离原因或放行依据"
                    rows={3}
                  />
                  <div className={styles.buttonRow}>
                    <Button
                      variant="secondary"
                      disabled={qualityNote.trim().length < 4 || pendingBatch}
                      onClick={() => void onDisposition('retest', qualityNote.trim())}
                    >
                      {dispositionLabels.retest}
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={qualityNote.trim().length < 4 || pendingBatch}
                      onClick={() => void onDisposition('isolate', qualityNote.trim())}
                    >
                      {dispositionLabels.isolate}
                    </Button>
                    <Button
                      variant="primary"
                      disabled={qualityNote.trim().length < 4 || pendingBatch}
                      onClick={() => void onDisposition('release', qualityNote.trim())}
                    >
                      {pendingBatch ? '提交中...' : dispositionLabels.release}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className={styles.permissionNotice}>复测、隔离和放行结论由质量工程师提交。</div>
              )}
            </article>
          </div>

          <article className={styles.panel}>
            <div className={styles.panelHeader}>
              <div>
                <div className={styles.panelTitle}>相关审计记录</div>
                <div className={styles.panelSub}>{selected.title}与批次质量处置记录。</div>
              </div>
              <span className={styles.smallLabel}>{relevantActivity.length} EVENTS</span>
            </div>
            <div className={styles.list}>
              {relevantActivity.length ? (
                relevantActivity.map((item) => (
                  <div className={styles.event} key={item.id}>
                    <time dateTime={item.timestamp}>{formatDateTime(item.timestamp)}</time>
                    <span className="eventKind">{item.actorRole ? roleLabels[item.actorRole] : '系统策略'}</span>
                    <span className="eventDetail">
                      <b>{item.title}</b> · {item.detail}
                    </span>
                  </div>
                ))
              ) : (
                <div className={styles.empty}>当前筛选项尚无关联操作记录。</div>
              )}
            </div>
          </article>
        </>
      ) : (
        <article className={styles.panel}>
          <div className={styles.empty}>当前筛选条件下没有异常记录。</div>
        </article>
      )}
    </section>
  );
}
