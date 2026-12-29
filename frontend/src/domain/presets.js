import { current } from './drafts.js';
import { differs, invalidReason, isRank, isUtility, normalized, sourceName } from './values.js';

export function suggestedRows(items, utilities) {
  return items
    .filter((item) => item.preset && isUtility(item) === utilities)
    .map((item) => ({ item, value: item.preset }));
}

export function saveChoices(session, pending) {
  const choices = [];
  if (pending.length) {
    choices.push({
      id: 'draft',
      label: '待应用的更改',
      rows: pending.map(({ item, change }) => ({ item, value: change.after })),
    });
  }
  if (session.receipt) {
    choices.push({
      id: 'last',
      label: '最近一次应用',
      rows: session.receipt.changes.map(({ id, after }) => ({
        item: session.byId.get(id),
        value: after,
      })),
    });
  }
  const rows = [];
  for (const item of session.items) {
    if (item.issue) continue;
    const value = current(session, item);
    if ((isRank(item) && value === '') || invalidReason(item, value)) continue;
    rows.push({ item, value: normalized(item, value) });
  }
  choices.push({ id: 'all', label: '全部已设置项', rows });
  return choices;
}

export function makePreset(name, rows) {
  const entries = rows.map(({ item, value }) => ({
    id: item.id,
    label: sourceName(item) + ' · ' + item.title,
    value,
  }));
  return { name: name.trim(), entries };
}

export function matchPreset(session, preset) {
  const rows = [];
  const skipped = [];
  const unchanged = [];
  for (const entry of preset.entries) {
    const item = session.byId.get(entry.id);
    if (!item || item.issue) {
      skipped.push({ ...entry, reason: item?.issue || '当前端别或权限组不匹配' });
      continue;
    }
    const before = current(session, item);
    if (!differs(item, entry.value, before)) {
      unchanged.push({ item, value: entry.value });
      continue;
    }
    rows.push({ item, before, value: entry.value, problem: invalidReason(item, entry.value) });
  }
  return { rows, skipped, unchanged };
}
