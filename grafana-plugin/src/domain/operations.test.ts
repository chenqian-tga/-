import {
  dataQualityLabel,
  filterExceptions,
  formatSampleAge,
  metricLevel,
  metrics,
  rolesForTransition,
  type OperationsException,
} from './operations';

const baseException: OperationsException = {
  id: 'alert-1',
  metric: 'pressure',
  title: '压力偏离',
  severity: 'attention',
  lifecycle: 'detected',
  value: 0.6,
  unit: 'MPa',
  threshold: [0.5, 0.8],
  scope: '化成柜',
  firstSeen: '2026-07-22T10:00:00Z',
  latestSeen: '2026-07-22T10:01:00Z',
  source: 'backend_policy',
};

describe('operations domain', () => {
  it('uses absolute current when evaluating policy levels', () => {
    const currentMetric = metrics.find((metric) => metric.key === 'current');
    expect(currentMetric).toBeDefined();
    expect(metricLevel(currentMetric!, -41)).toBe('critical');
    expect(metricLevel(currentMetric!, -35)).toBe('attention');
  });

  it('filters lifecycle groups and keeps critical items first', () => {
    const items: OperationsException[] = [
      baseException,
      {
        ...baseException,
        id: 'alert-2',
        severity: 'critical',
        lifecycle: 'in_progress',
        firstSeen: '2026-07-22T10:03:00Z',
      },
      { ...baseException, id: 'alert-3', lifecycle: 'closed', firstSeen: '2026-07-22T09:00:00Z' },
    ];

    expect(filterExceptions(items, 'all', 'all').map((item) => item.id)).toEqual(['alert-2', 'alert-3', 'alert-1']);
    expect(filterExceptions(items, 'all', 'working').map((item) => item.id)).toEqual(['alert-2']);
    expect(filterExceptions(items, 'attention', 'closed').map((item) => item.id)).toEqual(['alert-3']);
  });

  it('exposes backend-aligned review permissions', () => {
    expect(rolesForTransition('assigned')).toEqual(['shift_lead']);
    expect(rolesForTransition('closed')).toEqual(['shift_lead', 'quality_engineer']);
  });

  it('labels sample freshness and simulated aggregate evidence', () => {
    expect(formatSampleAge('2026-07-22T10:00:00Z', Date.parse('2026-07-22T10:00:17Z'))).toBe('17 秒前');
    expect(dataQualityLabel({ data_quality: 'simulated', channel_data_available: false } as never)).toBe(
      '模拟聚合数据'
    );
  });
});
