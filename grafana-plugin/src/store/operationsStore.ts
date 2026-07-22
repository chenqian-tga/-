import { useSyncExternalStore } from 'react';
import {
  type ActivityEntry,
  type ConnectionState,
  type ExceptionLifecycle,
  type OperationalRole,
  type OperationsException,
  type Workspace,
  buildExceptions,
  lifecycleLabel,
} from '../domain/operations';
import {
  type BackendAlert,
  type BackendOperation,
  getCurrentBatteryData,
  getOperationsSnapshot,
  transitionAlert,
  updateBatchDisposition,
  type BatteryPayload,
  type OperationsSnapshot,
} from '../services/batteryApi';
import { createBatteryStream } from '../services/batteryStream';

export type OperationsState = {
  payload?: BatteryPayload;
  history: BatteryPayload[];
  connection: ConnectionState;
  error?: string;
  selectedExceptionId?: string;
  workspace: Workspace;
  role: OperationalRole;
  exceptions: OperationsException[];
  activity: ActivityEntry[];
  refreshing: boolean;
  pendingAction?: string;
  notice?: string;
};

const initialState: OperationsState = {
  history: [],
  connection: 'connecting',
  workspace: 'overview',
  role: 'shift_lead',
  exceptions: [],
  activity: [],
  refreshing: false,
};

let state = initialState;
let streamStop: (() => void) | undefined;
let fallbackTimer: number | undefined;
let subscribers = new Set<() => void>();

function publish(next: Partial<OperationsState>) {
  state = { ...state, ...next };
  subscribers.forEach((subscriber) => subscriber());
}

function addActivity(entry: Omit<ActivityEntry, 'id' | 'timestamp'>) {
  const activity: ActivityEntry = {
    id: `${Date.now()}-${Math.random()}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };
  publish({ activity: [activity, ...state.activity].slice(0, 24) });
}

function mapAlert(alert: BackendAlert): OperationsException {
  return {
    id: alert.id,
    metric: alert.metric as OperationsException['metric'],
    title: alert.title,
    severity: alert.severity,
    lifecycle: alert.lifecycle as ExceptionLifecycle,
    value: alert.value,
    unit: alert.unit,
    threshold: alert.threshold,
    scope: alert.scope,
    relatedChannel: alert.related_channel > 0 ? alert.related_channel : undefined,
    firstSeen: alert.first_seen,
    latestSeen: alert.latest_seen,
    source: 'backend_policy',
    evidenceType: alert.evidence_type,
    ownerRole: alert.owner_role as OperationalRole | undefined,
  };
}

function mapOperation(operation: BackendOperation): ActivityEntry {
  return {
    id: operation.id,
    alertId: operation.alert_id,
    timestamp: operation.timestamp,
    kind: operation.kind,
    actorRole: operation.actor_role as OperationalRole | undefined,
    fromLifecycle: operation.from_lifecycle as ExceptionLifecycle | undefined,
    toLifecycle: operation.to_lifecycle as ExceptionLifecycle | undefined,
    title: operation.action,
    detail: operation.detail,
  };
}

function receiveSnapshot(snapshot: OperationsSnapshot) {
  const history = snapshot.history?.length
    ? snapshot.history.slice(-180)
    : [...state.history, snapshot.payload].slice(-180);
  publish({
    payload: snapshot.payload,
    history,
    exceptions: snapshot.alerts ? snapshot.alerts.map(mapAlert) : buildExceptions(snapshot.payload, state.exceptions),
    activity: snapshot.operations?.map(mapOperation) ?? state.activity,
    connection: 'online',
    error: undefined,
  });
}

async function requestSnapshot(showProgress = false) {
  if (showProgress) {
    publish({ refreshing: true, error: undefined, notice: undefined });
  }
  try {
    receiveSnapshot(await getOperationsSnapshot());
  } catch (error) {
    try {
      const payload = await getCurrentBatteryData();
      receiveSnapshot({ payload });
      publish({ connection: 'degraded', error: undefined });
    } catch {
      publish({ connection: 'degraded', error: error instanceof Error ? error.message : '数据服务不可用' });
    }
  } finally {
    if (showProgress) {
      publish({ refreshing: false });
    }
  }
}

function startFallbackPolling() {
  if (fallbackTimer !== undefined) {
    return;
  }
  fallbackTimer = window.setInterval(() => void requestSnapshot(), 5_000);
}

function stopFallbackPolling() {
  if (fallbackTimer !== undefined) {
    window.clearInterval(fallbackTimer);
  }
  fallbackTimer = undefined;
}

export const operationsActions = {
  start() {
    void requestSnapshot();
    streamStop?.();
    streamStop = createBatteryStream({
      onMessage: receiveSnapshot,
      onState: (connection) => {
        publish({ connection });
        if (connection === 'online') {
          stopFallbackPolling();
        } else {
          startFallbackPolling();
        }
      },
    });

    return () => {
      streamStop?.();
      streamStop = undefined;
      stopFallbackPolling();
    };
  },
  refresh() {
    return requestSnapshot(true);
  },
  clearNotice() {
    publish({ notice: undefined });
  },
  selectWorkspace(workspace: Workspace) {
    publish({ workspace });
  },
  selectException(selectedExceptionId: string) {
    publish({ selectedExceptionId, workspace: 'exceptions' });
  },
  selectRole(role: OperationalRole) {
    publish({ role });
  },
  async transitionException(id: string, lifecycle: ExceptionLifecycle, action: string, note = '') {
    const exceptionItem = state.exceptions.find((item) => item.id === id);
    if (!exceptionItem) {
      return;
    }
    publish({ pendingAction: `alert:${id}`, error: undefined, notice: undefined });
    try {
      const detail = note.trim() ? `${action}：${note.trim()}` : `${action}：${exceptionItem.title}`;
      const result = await transitionAlert(id, lifecycle, state.role, detail);
      const nextAlert = mapAlert(result.alert);
      publish({ exceptions: state.exceptions.map((item) => (item.id === id ? nextAlert : item)) });
      addActivity(mapOperation(result.operation));
      publish({ notice: `${exceptionItem.title}已更新为${lifecycleLabel(lifecycle)}` });
    } catch (error) {
      publish({ error: error instanceof Error ? error.message : '异常状态更新失败' });
    } finally {
      publish({ pendingAction: undefined });
    }
  },
  async updateBatchDisposition(status: string, note: string) {
    if (!state.payload?.batch?.id) {
      return;
    }
    publish({ pendingAction: `batch:${state.payload.batch.id}`, error: undefined, notice: undefined });
    try {
      const result = await updateBatchDisposition(
        state.payload.batch.id,
        status,
        state.role,
        note,
        state.payload.batch.cell_count
      );
      publish({
        payload: { ...state.payload, quality_disposition: { ...state.payload.quality_disposition, ...result } },
      });
      addActivity({
        kind: 'operator',
        title: '批次质量处置已更新',
        detail: `${result.label}：${note || state.payload.batch.id}`,
      });
      publish({ notice: `批次 ${state.payload.batch.id} 已更新为${result.label}` });
    } catch (error) {
      publish({ error: error instanceof Error ? error.message : '批次质量处置更新失败' });
    } finally {
      publish({ pendingAction: undefined });
    }
  },
};

export function useOperationsStore() {
  return useSyncExternalStore(
    (subscriber) => {
      subscribers.add(subscriber);
      return () => subscribers.delete(subscriber);
    },
    () => state,
    () => initialState
  );
}
