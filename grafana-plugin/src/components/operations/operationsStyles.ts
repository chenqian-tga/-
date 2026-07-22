import { css } from '@emotion/css';
import type { GrafanaTheme2 } from '@grafana/data';

export const getOperationsStyles = (theme: GrafanaTheme2) => ({
  app: css`
    width: 100%;
    min-width: 0;
    min-height: 100%;
    box-sizing: border-box;
    margin: 0;
    padding: ${theme.spacing(2)};
    color: #edf2f8;
    background: #0a0f17;
    @media (max-width: 620px) {
      padding: ${theme.spacing(1)};
    }
  `,
  header: css`
    border-bottom: 1px solid #303b4b;
    padding: ${theme.spacing(0.5, 0, 1.5)};
  `,
  brandBlock: css`
    min-width: 230px;
  `,
  contextRow: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${theme.spacing(1.5)};
    flex-wrap: wrap;
  `,
  context: css`
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: ${theme.spacing(0.75)};
    flex-wrap: wrap;
    color: #afbac8;
    font-size: 12px;
  `,
  eyebrow: css`
    color: #8190a5;
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0;
  `,
  heading: css`
    margin: ${theme.spacing(0.35, 0, 0)};
    color: #f4f7fb;
    font-size: 24px;
    line-height: 1.2;
    letter-spacing: 0;
  `,
  subtitle: css`
    margin: ${theme.spacing(0.4, 0, 0)};
    color: #8d9aad;
    font-size: 12px;
    line-height: 1.5;
  `,
  meta: css`
    border: 1px solid #313d4e;
    background: #111925;
    padding: ${theme.spacing(0.55, 0.8)};
    color: #acb8c8;
    font-size: 11px;
    white-space: nowrap;
  `,
  linkState: css`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    border: 1px solid currentColor;
    padding: ${theme.spacing(0.5, 0.8)};
    font-size: 11px;
    font-weight: 700;
    white-space: nowrap;
    &::before {
      content: '';
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: currentColor;
    }
  `,
  degraded: css`
    color: #e3a555;
  `,
  critical: css`
    color: #ff6f87;
  `,
  attention: css`
    color: #e7ad59;
  `,
  normal: css`
    color: #5dcc95;
  `,
  navigationRow: css`
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: ${theme.spacing(2)};
    margin-top: ${theme.spacing(1)};
    @media (max-width: 900px) {
      align-items: stretch;
      flex-direction: column;
      gap: ${theme.spacing(1)};
    }
  `,
  nav: css`
    display: flex;
    min-width: 0;
    gap: ${theme.spacing(0.5)};
    overflow-x: auto;
  `,
  navButton: css`
    min-height: 36px;
    border: 0;
    border-bottom: 2px solid transparent;
    background: transparent;
    color: #95a2b4;
    padding: ${theme.spacing(0.75, 1)};
    font-size: 13px;
    cursor: pointer;
    white-space: nowrap;
    transition:
      color 140ms ease,
      border-color 140ms ease,
      background 140ms ease;
    &:hover {
      color: #edf2f8;
      background: #131c29;
    }
    &:focus-visible {
      outline: 2px solid #57a8f7;
      outline-offset: -2px;
    }
  `,
  navActive: css`
    color: #f5f8fc;
    border-color: #4ca3f7;
    background: #111a27;
  `,
  roleGroup: css`
    display: flex;
    max-width: 100%;
    border: 1px solid #313d4e;
    background: #101722;
    overflow-x: auto;
  `,
  roleButton: css`
    min-height: 32px;
    border: 0;
    border-right: 1px solid #313d4e;
    background: transparent;
    color: #96a3b4;
    padding: ${theme.spacing(0.6, 0.85)};
    font-size: 11px;
    cursor: pointer;
    white-space: nowrap;
    &:last-child {
      border-right: 0;
    }
    &:hover {
      color: #edf3f9;
      background: #16202d;
    }
    &:focus-visible {
      outline: 2px solid #57a8f7;
      outline-offset: -2px;
    }
  `,
  roleActive: css`
    background: #1b3147;
    color: #f0f6fc;
  `,
  dataBoundary: css`
    display: grid;
    grid-template-columns: auto minmax(180px, 1fr) minmax(240px, 1fr);
    gap: ${theme.spacing(1)};
    align-items: center;
    margin-top: ${theme.spacing(1)};
    border-left: 3px solid #e7ad59;
    background: #191811;
    padding: ${theme.spacing(1, 1.25)};
    color: #b6c0cc;
    font-size: 11px;
    b {
      color: #f2bd6b;
      font-size: 12px;
    }
    @media (max-width: 760px) {
      grid-template-columns: 1fr;
      gap: ${theme.spacing(0.5)};
    }
  `,
  successBanner: css`
    display: flex;
    align-items: center;
    gap: ${theme.spacing(1)};
    margin-top: ${theme.spacing(1)};
    border-left: 3px solid #5dcc95;
    background: #101b18;
    padding: ${theme.spacing(0.9, 1.25)};
    color: #aebcb7;
    font-size: 12px;
    b {
      color: #72d9a5;
    }
  `,
  errorBanner: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${theme.spacing(1)};
    margin-top: ${theme.spacing(1)};
    border-left: 3px solid #ff6f87;
    background: #1d1217;
    padding: ${theme.spacing(0.9, 1.25)};
    color: #c7b1b7;
    font-size: 12px;
    div {
      display: grid;
      gap: 3px;
    }
    b {
      color: #ff8296;
    }
  `,
  workspaceStage: css`
    width: 100%;
    min-width: 0;
    min-height: 620px;
    padding-top: ${theme.spacing(1.5)};
  `,
  workspaceIntro: css`
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: ${theme.spacing(2)};
    border-bottom: 1px solid #303b4b;
    padding: ${theme.spacing(0, 0, 1.25)};
    @media (max-width: 760px) {
      align-items: flex-start;
      flex-direction: column;
      gap: ${theme.spacing(1)};
    }
  `,
  workspaceTitle: css`
    margin: ${theme.spacing(0.35, 0, 0)};
    color: #f0f4fa;
    font-size: 19px;
    line-height: 1.25;
    letter-spacing: 0;
  `,
  workspaceDescription: css`
    margin: ${theme.spacing(0.4, 0, 0)};
    color: #8e9caf;
    font-size: 12px;
  `,
  workspaceFocus: css`
    display: grid;
    gap: 3px;
    min-width: 218px;
    border-left: 2px solid #4ca3f7;
    padding-left: ${theme.spacing(1)};
    color: #8e9caf;
    font-size: 10px;
    b {
      color: #edf2f8;
      font-size: 12px;
    }
    small {
      color: #748398;
      font-size: 10px;
    }
  `,
  workspaceEnter: css`
    width: 100%;
    min-width: 0;
    @keyframes batteryWorkspaceEnter {
      from {
        opacity: 0.15;
        transform: translateY(3px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }
    animation: batteryWorkspaceEnter 160ms cubic-bezier(0.2, 0.8, 0.2, 1) both;
    @media (prefers-reduced-motion: reduce) {
      animation: none;
    }
  `,
  content: css`
    display: grid;
    width: 100%;
    min-width: 0;
    gap: ${theme.spacing(1.25)};
    padding-top: ${theme.spacing(1.25)};
  `,
  priority: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${theme.spacing(1.5)};
    border: 1px solid #70582f;
    border-left: 3px solid #e7ad59;
    background: #191811;
    padding: ${theme.spacing(1.15, 1.35)};
    @media (max-width: 620px) {
      align-items: flex-start;
      flex-direction: column;
    }
  `,
  priorityCritical: css`
    border-color: #75404c;
    border-left-color: #ff6f87;
    background: #1b1217;
  `,
  priorityNormal: css`
    border-color: #315846;
    border-left-color: #5dcc95;
    background: #101a17;
  `,
  priorityTitle: css`
    display: flex;
    align-items: center;
    gap: ${theme.spacing(1)};
    font-size: 14px;
    font-weight: 700;
  `,
  priorityDetail: css`
    margin-top: 4px;
    color: #aeb8c6;
    font-size: 11px;
    line-height: 1.5;
  `,
  grid4: css`
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: ${theme.spacing(1)};
    @media (max-width: 980px) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    @media (max-width: 520px) {
      grid-template-columns: 1fr;
    }
  `,
  statistic: css`
    min-height: 102px;
    border-top: 2px solid #3b4b60;
    background: #111925;
    padding: ${theme.spacing(1.15)};
    box-sizing: border-box;
  `,
  statLabel: css`
    color: #9aa8b9;
    font-size: 11px;
  `,
  statValue: css`
    margin-top: ${theme.spacing(0.8)};
    color: #f0f4fa;
    font-size: 22px;
    line-height: 1.1;
    font-weight: 700;
    overflow-wrap: anywhere;
  `,
  statDetail: css`
    margin-top: ${theme.spacing(0.8)};
    color: #8190a4;
    font-size: 10px;
    line-height: 1.45;
  `,
  split: css`
    display: grid;
    grid-template-columns: minmax(0, 1.5fr) minmax(290px, 0.8fr);
    gap: ${theme.spacing(1.25)};
    @media (max-width: 980px) {
      grid-template-columns: 1fr;
    }
  `,
  panel: css`
    min-width: 0;
    border: 1px solid #2e3a4b;
    background: #111925;
    padding: ${theme.spacing(1.35)};
    @media (max-width: 620px) {
      padding: ${theme.spacing(1)};
    }
  `,
  panelHeader: css`
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: ${theme.spacing(1)};
    margin-bottom: ${theme.spacing(1.1)};
  `,
  panelTitle: css`
    color: #f0f4fa;
    font-size: 13px;
    font-weight: 700;
    line-height: 1.35;
  `,
  panelSub: css`
    margin-top: 3px;
    color: #8795a7;
    font-size: 10px;
    line-height: 1.45;
  `,
  smallLabel: css`
    color: #8492a5;
    font-size: 9px;
    font-weight: 700;
    text-transform: uppercase;
  `,
  smallValue: css`
    margin-top: 4px;
    color: #eff4fa;
    font-size: 12px;
    font-weight: 700;
    overflow-wrap: anywhere;
  `,
  list: css`
    display: grid;
    gap: 0;
    min-width: 0;
  `,
  row: css`
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: ${theme.spacing(1)};
    align-items: center;
    border-top: 1px solid #2a3545;
    padding: ${theme.spacing(1, 0)};
    text-align: left;
    background: transparent;
    color: inherit;
  `,
  rowButton: css`
    width: 100%;
    border-right: 0;
    border-bottom: 0;
    border-left: 0;
    cursor: pointer;
    &:hover {
      background: #172130;
    }
    &:hover b {
      color: #81baff;
    }
    &:focus-visible {
      outline: 2px solid #57a8f7;
      outline-offset: -2px;
    }
  `,
  exceptionName: css`
    color: #e9eff8;
    font-size: 12px;
    font-weight: 700;
  `,
  exceptionMeta: css`
    display: block;
    margin-top: 4px;
    color: #8795a7;
    font-size: 10px;
    line-height: 1.45;
  `,
  status: css`
    display: inline-flex;
    align-items: center;
    border: 1px solid currentColor;
    padding: 3px 6px;
    font-size: 9px;
    font-weight: 700;
    white-space: nowrap;
  `,
  facts: css`
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: ${theme.spacing(0.9, 1.25)};
    margin-top: ${theme.spacing(1)};
    @media (max-width: 460px) {
      grid-template-columns: 1fr;
    }
  `,
  fact: css`
    min-width: 0;
    border-top: 1px solid #2c3748;
    padding-top: ${theme.spacing(0.7)};
  `,
  note: css`
    margin-top: ${theme.spacing(1.25)};
    border-left: 2px solid #4ca3f7;
    padding: ${theme.spacing(0.4, 0, 0.4, 1)};
    color: #aeb9c9;
    font-size: 11px;
    line-height: 1.55;
  `,
  muted: css`
    color: #8795a7;
    font-size: 11px;
    line-height: 1.5;
  `,
  empty: css`
    padding: ${theme.spacing(2.5, 0)};
    color: #8795a7;
    font-size: 12px;
  `,
  tableWrap: css`
    width: 100%;
    min-width: 0;
    overflow-x: auto;
  `,
  metricTable: css`
    width: 100%;
    min-width: 720px;
    border-collapse: collapse;
    color: #aeb9c8;
    font-size: 11px;
    th {
      border-bottom: 1px solid #3a4657;
      padding: ${theme.spacing(0.7, 0.8)};
      color: #8391a5;
      font-size: 9px;
      text-align: left;
      text-transform: uppercase;
    }
    td {
      border-bottom: 1px solid #283343;
      padding: ${theme.spacing(0.85, 0.8)};
      vertical-align: middle;
    }
    tbody tr:last-child td {
      border-bottom: 0;
    }
    b {
      display: block;
      color: #e8eef7;
      font-size: 11px;
    }
    small {
      display: block;
      margin-top: 3px;
      color: #758397;
      font-size: 9px;
    }
  `,
  metricValue: css`
    color: #f1f5fa;
    font-family: ui-monospace, SFMono-Regular, Consolas, monospace;
    font-size: 12px;
    font-weight: 700;
  `,
  levelCell: css`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 10px;
    font-weight: 700;
    white-space: nowrap;
    i {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: currentColor;
    }
  `,
  event: css`
    display: grid;
    grid-template-columns: 112px 132px minmax(0, 1fr);
    gap: ${theme.spacing(1)};
    border-top: 1px solid #2a3545;
    padding: ${theme.spacing(0.9, 0)};
    color: #8391a4;
    font-size: 10px;
    line-height: 1.5;
    .eventDetail {
      min-width: 0;
      color: #8f9daf;
      overflow-wrap: anywhere;
    }
    .eventDetail b {
      color: #dfe7f1;
      font-weight: 600;
    }
    .eventKind {
      color: #d4deea;
      font-weight: 600;
    }
    @media (max-width: 620px) {
      grid-template-columns: 92px minmax(0, 1fr);
      .eventDetail {
        grid-column: 1 / -1;
      }
    }
  `,
  filterBar: css`
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: ${theme.spacing(1)};
    flex-wrap: wrap;
    border-bottom: 1px solid #303b4b;
    padding-bottom: ${theme.spacing(1)};
  `,
  filterGroup: css`
    display: flex;
    max-width: 100%;
    border: 1px solid #303c4d;
    overflow-x: auto;
  `,
  filterButton: css`
    min-height: 30px;
    border: 0;
    border-right: 1px solid #303c4d;
    background: #101722;
    color: #93a1b3;
    padding: ${theme.spacing(0.5, 0.8)};
    font-size: 10px;
    cursor: pointer;
    white-space: nowrap;
    &:last-child {
      border-right: 0;
    }
    &:hover {
      color: #edf2f8;
      background: #172130;
    }
    &:focus-visible {
      outline: 2px solid #57a8f7;
      outline-offset: -2px;
    }
  `,
  filterActive: css`
    background: #1a3046;
    color: #f0f6fc;
  `,
  queue: css`
    display: grid;
    grid-template-columns: minmax(220px, 0.72fr) minmax(320px, 1.15fr) minmax(270px, 0.85fr);
    gap: ${theme.spacing(1.25)};
    align-items: start;
    @media (max-width: 1180px) {
      grid-template-columns: minmax(230px, 0.75fr) minmax(0, 1.25fr);
      > article:last-child {
        grid-column: 1 / -1;
      }
    }
    @media (max-width: 760px) {
      grid-template-columns: 1fr;
      > article:last-child {
        grid-column: auto;
      }
    }
  `,
  queueItem: css`
    width: 100%;
    border: 0;
    border-top: 1px solid #2a3545;
    background: transparent;
    color: inherit;
    padding: ${theme.spacing(1, 0)};
    text-align: left;
    cursor: pointer;
    &:first-child {
      border-top: 0;
    }
    &:hover {
      background: #172130;
    }
    &:focus-visible {
      outline: 2px solid #57a8f7;
      outline-offset: -2px;
    }
  `,
  queueItemActive: css`
    box-shadow: inset 3px 0 #4ca3f7;
    background: #142235;
    padding-left: ${theme.spacing(1)};
  `,
  queueItemTop: css`
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: ${theme.spacing(0.75)};
  `,
  actionList: css`
    display: grid;
    gap: ${theme.spacing(0.75)};
  `,
  nextAction: css`
    display: grid;
    gap: ${theme.spacing(0.65)};
    border-left: 3px solid #5dcc95;
    padding: ${theme.spacing(0.25, 0, 0.25, 1)};
  `,
  nextActionTitle: css`
    color: #edf3fa;
    font-size: 13px;
    font-weight: 700;
    line-height: 1.45;
  `,
  formLabel: css`
    color: #aeb9c8;
    font-size: 10px;
    font-weight: 700;
  `,
  textarea: css`
    width: 100%;
    min-height: 66px;
    box-sizing: border-box;
    resize: vertical;
    border: 1px solid #3a4759;
    border-radius: 2px;
    background: #0d141f;
    padding: ${theme.spacing(0.75)};
    color: #edf2f8;
    font: inherit;
    font-size: 11px;
    line-height: 1.5;
    &::placeholder {
      color: #667589;
    }
    &:focus {
      border-color: #57a8f7;
      outline: 1px solid #57a8f7;
    }
  `,
  permissionNotice: css`
    border-left: 2px solid #e7ad59;
    background: #181812;
    padding: ${theme.spacing(0.75, 1)};
    color: #b5aa93;
    font-size: 10px;
    line-height: 1.5;
  `,
  buttonRow: css`
    display: flex;
    gap: ${theme.spacing(0.65)};
    flex-wrap: wrap;
  `,
  inlineActions: css`
    display: flex;
    gap: ${theme.spacing(0.75)};
    margin-top: ${theme.spacing(1)};
    flex-wrap: wrap;
  `,
  sectionDivider: css`
    height: 1px;
    margin: ${theme.spacing(1.5, 0)};
    background: #303b4b;
  `,
  diagnosticHeader: css`
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: ${theme.spacing(1.5)};
    flex-wrap: wrap;
  `,
  entityName: css`
    margin-top: 3px;
    color: #f2f6fa;
    font-size: 24px;
    font-weight: 700;
    letter-spacing: 0;
    overflow-wrap: anywhere;
  `,
  detailStrip: css`
    display: flex;
    gap: ${theme.spacing(1.5)};
    flex-wrap: wrap;
    color: #a8b5c6;
    font-size: 11px;
    b {
      color: #e9eff7;
    }
  `,
  diagnosticControls: css`
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: ${theme.spacing(1)};
    flex-wrap: wrap;
    border-top: 1px solid #303b4b;
    border-bottom: 1px solid #303b4b;
    padding: ${theme.spacing(1, 0)};
  `,
  controlBlock: css`
    display: grid;
    gap: ${theme.spacing(0.45)};
    min-width: 0;
  `,
  controlLabel: css`
    color: #8190a5;
    font-size: 9px;
    font-weight: 700;
    text-transform: uppercase;
  `,
  segmentGroup: css`
    display: flex;
    max-width: 100%;
    border: 1px solid #303c4d;
    overflow-x: auto;
  `,
  segmentButton: css`
    min-height: 30px;
    border: 0;
    border-right: 1px solid #303c4d;
    background: #101722;
    color: #93a1b3;
    padding: ${theme.spacing(0.5, 0.8)};
    font-size: 10px;
    cursor: pointer;
    white-space: nowrap;
    &:last-child {
      border-right: 0;
    }
    &:hover {
      color: #edf2f8;
      background: #172130;
    }
    &:focus-visible {
      outline: 2px solid #57a8f7;
      outline-offset: -2px;
    }
  `,
  segmentActive: css`
    background: #1a3046;
    color: #f0f6fc;
  `,
  statStrip: css`
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    border: 1px solid #2e3a4b;
    background: #111925;
    @media (max-width: 980px) {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
    @media (max-width: 620px) {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
    @media (max-width: 400px) {
      grid-template-columns: 1fr;
    }
  `,
  miniStat: css`
    display: grid;
    gap: 5px;
    min-width: 0;
    min-height: 82px;
    border-right: 1px solid #2e3a4b;
    padding: ${theme.spacing(1)};
    box-sizing: border-box;
    span {
      color: #8492a5;
      font-size: 9px;
    }
    b {
      color: #f0f4fa;
      font-size: 15px;
      overflow-wrap: anywhere;
    }
    small {
      color: #758397;
      font-size: 9px;
      line-height: 1.4;
    }
    &:last-child {
      border-right: 0;
    }
  `,
  readingBar: css`
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: ${theme.spacing(1.5)};
    border-top: 1px solid #2a3545;
    border-bottom: 1px solid #2a3545;
    padding: ${theme.spacing(0.9, 0)};
    @media (max-width: 620px) {
      align-items: flex-start;
      flex-direction: column;
    }
  `,
  readingValue: css`
    color: #f3f7fb;
    font-size: 20px;
    font-weight: 700;
  `,
  readingMeta: css`
    color: #8d9caf;
    font-size: 10px;
    line-height: 1.5;
    text-align: right;
    @media (max-width: 620px) {
      text-align: left;
    }
  `,
  trend: css`
    height: 272px;
    overflow: hidden;
    border-bottom: 1px solid #2a3545;
    padding: ${theme.spacing(1, 0, 0)};
    box-sizing: border-box;
  `,
  trendSvg: css`
    display: block;
    width: 100%;
    height: 100%;
    overflow: hidden;
  `,
  trendCaption: css`
    display: flex;
    justify-content: space-between;
    gap: ${theme.spacing(1)};
    padding-top: ${theme.spacing(0.7)};
    color: #8291a5;
    font-size: 9px;
    line-height: 1.5;
    @media (max-width: 620px) {
      flex-direction: column;
    }
  `,
  gridLine: css`
    stroke: #2d394a;
    stroke-width: 0.35;
  `,
  focusedLine: css`
    fill: none;
    stroke: #5dcc95;
    stroke-width: 2;
    stroke-linejoin: round;
    stroke-linecap: round;
    vector-effect: non-scaling-stroke;
  `,
  focusedAttention: css`
    stroke: #e7ad59 !important;
  `,
  focusedCritical: css`
    stroke: #ff6f87 !important;
  `,
  attentionLine: css`
    stroke: #e7ad59;
    stroke-width: 1;
    stroke-dasharray: 5 4;
    vector-effect: non-scaling-stroke;
  `,
  criticalLine: css`
    stroke: #ff6f87;
    stroke-width: 1;
    stroke-dasharray: 5 4;
    vector-effect: non-scaling-stroke;
  `,
  axisText: css`
    fill: #8291a5;
    font-size: 9px;
  `,
  compactList: css`
    display: grid;
    gap: 0;
    margin-top: ${theme.spacing(0.5)};
    > div {
      display: grid;
      grid-template-columns: 58px minmax(0, 1fr);
      gap: ${theme.spacing(0.75)};
      border-top: 1px solid #2a3545;
      padding: ${theme.spacing(0.7, 0)};
      color: #8d9caf;
      font-size: 9px;
    }
    time {
      color: #718095;
    }
    span {
      overflow-wrap: anywhere;
    }
  `,
  boundaryBar: css`
    display: grid;
    grid-template-columns: auto minmax(180px, 0.8fr) minmax(260px, 1.2fr);
    gap: ${theme.spacing(1)};
    align-items: center;
    border-left: 3px solid #4ca3f7;
    background: #101823;
    padding: ${theme.spacing(1, 1.25)};
    color: #9ca9ba;
    font-size: 10px;
    line-height: 1.5;
    b {
      color: #dfeaf6;
    }
    @media (max-width: 760px) {
      grid-template-columns: 1fr;
      gap: ${theme.spacing(0.4)};
    }
  `,
});

export type OperationsStyles = ReturnType<typeof getOperationsStyles>;
