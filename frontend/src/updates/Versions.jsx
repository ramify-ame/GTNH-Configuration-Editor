import {
  ArrowUpCircle,
  CheckCircle2,
  CircleAlert,
  CircleHelp,
  CircleMinus,
  ExternalLink,
  GitBranch,
  LoaderCircle,
  Monitor,
  Minus,
} from 'lucide-preact';
import { releaseLink, states, variantLabel } from '../domain/updates.js';
import { runtime } from '../state/desktop.js';
import { checking } from '../state/updates.js';

const symbols = {
  ready: Minus,
  update: ArrowUpCircle,
  current: CheckCircle2,
  review: CircleHelp,
  failed: CircleAlert,
  ahead: Monitor,
  stopped: CircleMinus,
};

function Version({ version, variant, title, missing }) {
  if (!version)
    return (
      <span class="version-missing" title={title}>
        {missing || '—'}
      </span>
    );
  const label = variantLabel(variant);
  return (
    <div class="version-number" title={title}>
      <code>{version}</code>
      {label && <small>{label}</small>}
    </div>
  );
}

function State({ row }) {
  const pending = checking.value && row.status === 'ready';
  const Icon = pending ? LoaderCircle : symbols[row.status];
  const time = row.checked && new Date(row.checked).toLocaleTimeString('zh-CN');
  return (
    <span class={'version-state ' + row.status} title={time ? '获取时间 ' + time : row.note}>
      <Icon class={pending ? 'spin' : ''} size={14} />
      {pending ? '查询中' : states[row.status].label}
    </span>
  );
}

function VersionRow({ row }) {
  const missing =
    row.id === 'oou-xml'
      ? row.scriptDate || 'ZIP 包'
      : row.path.toLowerCase().endsWith('.zip')
        ? '未标日期'
        : '未知';
  const link = releaseLink(row);
  const details = row.asset || row.tag;
  const channel =
    row.id === 'gtnh-omni' ? 'Git 标签' : row.variant?.startsWith('dev-') ? '开发版' : '';
  return (
    <tbody class={'version-row ' + row.status}>
      <tr>
        <td class="project-cell">
          <strong title={row.path}>{row.name}</strong>
          <div class="project-source" title={row.repo}>
            <GitBranch size={12} />
            <span>{row.repo}</span>
          </div>
        </td>
        <td>
          <Version
            version={row.local}
            variant={row.variant}
            title={row.path}
            missing={missing}
          />
        </td>
        <td class="version-latest">
          <Version version={row.latest} variant={row.latestVariant} title={details} />
          {channel && <small>{channel}</small>}
        </td>
        <td>
          <State row={row} />
        </td>
        <td>
          <button
            class="small-icon release-link"
            aria-label={'查看 ' + row.name + ' 发布页'}
            title={'在浏览器查看发布页\n' + link}
            onClick={() => runtime.BrowserOpenURL(link)}
          >
            <ExternalLink size={16} />
          </button>
        </td>
      </tr>
      {row.note && (
        <tr>
          <td class="version-note" colSpan={5}>
            {row.note}
          </td>
        </tr>
      )}
      {row.otherTag && (
        <tr>
          <td class="version-note" colSpan={5}>
            仅比较编号版本。另有较新的非编号发布{' '}
            <button
              class="inline-link"
              onClick={() => runtime.BrowserOpenURL(releaseLink(row, row.otherTag))}
            >
              {row.otherTag}
              <ExternalLink size={12} />
            </button>
          </td>
        </tr>
      )}
    </tbody>
  );
}

export function Versions({ rows }) {
  return (
    <table class="version-table" aria-label="本地与 GitHub 的模组和资源包版本">
      <colgroup>
        <col class="project-col" />
        <col />
        <col />
        <col class="status-col" />
        <col class="link-col" />
      </colgroup>
      <thead>
        <tr>
          <th scope="col">项目与仓库</th>
          <th scope="col">本地版本</th>
          <th scope="col">最新版本</th>
          <th scope="col">更新状态</th>
          <th scope="col">发布页</th>
        </tr>
      </thead>
      {rows.map((row) => (
        <VersionRow key={row.path} row={row} />
      ))}
    </table>
  );
}
