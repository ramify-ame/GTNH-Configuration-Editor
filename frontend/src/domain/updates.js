export const states = {
  ready: { label: '待查询', group: 'ready' },
  update: { label: '可更新', group: 'update' },
  current: { label: '已是最新', group: 'current' },
  ahead: { label: '本地较新', group: 'attention' },
  review: { label: '需确认', group: 'attention' },
  failed: { label: '查询失败', group: 'attention' },
  stopped: { label: '已停止', group: 'attention' },
};

export function summarize(rows) {
  const counts = {
    all: rows.length,
    ready: 0,
    update: 0,
    current: 0,
    attention: 0,
    failed: 0,
    stopped: 0,
  };
  for (const row of rows) {
    counts[states[row.status].group]++;
    if (row.status === 'failed' || row.status === 'stopped') counts[row.status]++;
  }
  return counts;
}

const priority = {
  update: 0,
  failed: 1,
  review: 2,
  stopped: 3,
  ahead: 4,
  current: 5,
  ready: 6,
};

export function visibleRows(rows, group, search, checking) {
  const term = search.trim().toLowerCase();
  const result = rows.filter((row) => {
    if (group !== 'all' && states[row.status].group !== group) return false;
    return (
      !term ||
      [
        row.name,
        row.id,
        row.repo,
        row.path.split(/[\\/]/).at(-1),
        row.local,
        row.latest,
        row.asset,
        row.tag,
      ].some((text) => text?.toLowerCase().includes(term))
    );
  });
  if (!checking) result.sort((a, b) => priority[a.status] - priority[b.status]);
  return result;
}

export function releaseLink(row, tag = row.tag) {
  const base = 'https://github.com/' + row.repo + '/releases';
  return tag ? base + '/tag/' + encodeURIComponent(tag) : base;
}

export function variantLabel(variant) {
  if (!variant || variant.startsWith('dev-')) return '';
  if (/^2\d\d$/.test(variant)) return 'GTNH ' + variant.split('').join('.');
  if (variant.startsWith('2.')) return 'GTNH ' + variant;
  if (variant === 'unlimited') return 'Unlimited';
  if (variant === 'fairplay') return 'FairPlay';
  return variant;
}

function versionText(version, variant) {
  const label = variantLabel(variant);
  return label ? version + ' (' + label + ')' : version;
}

export function updateList(rows) {
  return rows
    .filter((row) => row.status === 'update')
    .map((row) => {
      const local = versionText(row.local, row.variant);
      const latest = versionText(row.latest, row.latestVariant);
      return row.name + '  ' + local + ' → ' + latest + '\n' + releaseLink(row);
    })
    .join('\n\n');
}
