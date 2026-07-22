import React, { startTransition, useCallback, useEffect } from 'react';
import { Button, useStyles2 } from '@grafana/ui';
import {
  dataQualityLabel,
  dataSourceLabel,
  formatSampleAge,
  type OperationalRole,
  roleLabels,
  workspaceLabels,
} from '../domain/operations';
import { operationsActions, useOperationsStore } from '../store/operationsStore';
import { DiagnosticsWorkspace } from '../components/operations/DiagnosticsWorkspace';
import { ExceptionWorkspace } from '../components/operations/ExceptionWorkspace';
import { OverviewWorkspace } from '../components/operations/OverviewWorkspace';
import { getOperationsStyles } from '../components/operations/operationsStyles';
import { WorkspaceFrame } from '../components/operations/WorkspaceFrame';

const roles: OperationalRole[] = ['operator', 'shift_lead', 'engineer', 'quality_engineer'];
const workspaces = ['overview', 'exceptions', 'diagnostics'] as const;

function connectionText(connection: ReturnType<typeof useOperationsStore>['connection']) {
  return { connecting: '建立链路', online: '实时在线', reconnecting: '正在重连', degraded: '快照降级' }[connection];
}

export function BatteryOperationsPage() {
  const styles = useStyles2(getOperationsStyles);
  const state = useOperationsStore();

  useEffect(() => operationsActions.start(), []);
  useEffect(() => {
    const documentRoot = document.documentElement;
    const previousTranslate = documentRoot.getAttribute('translate');
    const previousLanguage = documentRoot.lang;
    documentRoot.setAttribute('translate', 'no');
    documentRoot.lang = 'zh-CN';
    return () => {
      if (previousTranslate) {
        documentRoot.setAttribute('translate', previousTranslate);
      } else {
        documentRoot.removeAttribute('translate');
      }
      documentRoot.lang = previousLanguage;
    };
  }, []);
  useEffect(() => {
    if (!state.notice) {
      return;
    }
    const timer = window.setTimeout(() => operationsActions.clearNotice(), 5_000);
    return () => window.clearTimeout(timer);
  }, [state.notice]);

  const openException = useCallback((id: string) => startTransition(() => operationsActions.selectException(id)), []);
  const selectWorkspace = useCallback(
    (workspace: (typeof workspaces)[number]) => startTransition(() => operationsActions.selectWorkspace(workspace)),
    []
  );
  const selectRole = useCallback(
    (role: OperationalRole) => startTransition(() => operationsActions.selectRole(role)),
    []
  );

  return (
    <main className={`${styles.app} notranslate`} translate="no">
      <header className={styles.header}>
        <div className={styles.contextRow}>
          <div className={styles.brandBlock}>
            <div className={styles.eyebrow}>BATTERY OPERATIONS</div>
            <h1 className={styles.heading}>电池运行与异常处置</h1>
            <p className={styles.subtitle}>
              {state.payload?.equipment.line ?? '化成区'} · {state.payload?.equipment.id ?? '机架 A'} ·{' '}
              {state.payload?.batch.id ?? '等待批次'}
            </p>
          </div>
          <div className={styles.context}>
            <span className={`${styles.linkState} ${state.connection === 'online' ? styles.normal : styles.degraded}`}>
              {connectionText(state.connection)}
            </span>
            <span className={styles.meta}>{dataSourceLabel(state.payload)}</span>
            <span className={styles.meta}>{dataQualityLabel(state.payload)}</span>
            <span className={styles.meta}>{formatSampleAge(state.payload?.timestamp)}</span>
            <Button
              variant="secondary"
              icon="sync"
              disabled={state.refreshing}
              onClick={() => void operationsActions.refresh()}
              aria-label="刷新实时数据"
              title="刷新实时数据"
            />
          </div>
        </div>

        <div className={styles.navigationRow}>
          <nav className={styles.nav} aria-label="工作台导航">
            {workspaces.map((workspace) => (
              <button
                key={workspace}
                className={`${styles.navButton} ${state.workspace === workspace ? styles.navActive : ''}`}
                aria-current={state.workspace === workspace ? 'page' : undefined}
                onClick={() => selectWorkspace(workspace)}
              >
                {workspaceLabels[workspace]}
              </button>
            ))}
          </nav>
          <div className={styles.roleGroup} role="group" aria-label="工作角色">
            {roles.map((role) => (
              <button
                key={role}
                className={`${styles.roleButton} ${state.role === role ? styles.roleActive : ''}`}
                aria-pressed={state.role === role}
                onClick={() => selectRole(role)}
              >
                {roleLabels[role]}
              </button>
            ))}
          </div>
        </div>
      </header>

      {state.payload?.measurement_note && (
        <div className={styles.dataBoundary} role="note">
          <b>{state.payload.channel_data_available ? '通道证据可用' : '聚合证据'}</b>
          <span>{state.payload.measurement_note}</span>
          <span>阈值命中需要人工确认，不等同于设备故障已经确认。</span>
        </div>
      )}

      {state.notice && (
        <div className={styles.successBanner} role="status">
          <b>操作已记录</b>
          <span>{state.notice}</span>
        </div>
      )}
      {state.error && (
        <div className={styles.errorBanner} role="alert">
          <div>
            <b>数据或操作请求失败</b>
            <span>{state.error}</span>
          </div>
          <Button variant="secondary" icon="sync" onClick={() => void operationsActions.refresh()}>
            重试
          </Button>
        </div>
      )}

      <WorkspaceFrame workspace={state.workspace} role={state.role} styles={styles}>
        {state.workspace === 'overview' && (
          <OverviewWorkspace state={state} styles={styles} onSelectException={openException} />
        )}
        {state.workspace === 'exceptions' && (
          <ExceptionWorkspace
            state={state}
            styles={styles}
            onSelect={openException}
            onDiagnose={() => selectWorkspace('diagnostics')}
            onTransition={operationsActions.transitionException}
            onDisposition={operationsActions.updateBatchDisposition}
          />
        )}
        {state.workspace === 'diagnostics' && (
          <DiagnosticsWorkspace state={state} styles={styles} onSelectException={openException} />
        )}
      </WorkspaceFrame>
    </main>
  );
}
