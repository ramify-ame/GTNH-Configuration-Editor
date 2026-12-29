import { differs, invalidReason, isRank, normalized } from './values.js';

function indexItems(items) {
  const byId = new Map();
  const sections = new Map();
  const ranks = new Map();
  for (const item of items) {
    byId.set(item.id, item);
    const groups = isRank(item) ? ranks : sections;
    const key = isRank(item) ? item.group : item.section;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  return { items, byId, sections, ranks };
}

export function createSession(panel) {
  const index = indexItems(panel.items);
  const rank = index.ranks.has('player') ? 'player' : index.ranks.keys().next().value;
  return { ...panel, ...index, rank, draft: {}, receipt: null };
}

export function current(session, item) {
  return session.draft[item.id] ?? item.value;
}

export function pendingEdits(session) {
  const edits = [];
  for (const [id, value] of Object.entries(session.draft)) {
    const item = session.byId.get(id);
    if (!differs(item, value)) continue;
    edits.push({
      item,
      value,
      problem: invalidReason(item, value),
      change: { id, path: item.path, before: item.value, after: normalized(item, value) },
    });
  }
  return edits;
}

export function withValues(session, patch) {
  return { ...session, draft: { ...session.draft, ...patch } };
}

export function undo(session, id) {
  const draft = { ...session.draft };
  delete draft[id];
  return { ...session, draft };
}

export function withReceipt(session, receipt) {
  const applied = new Map(receipt.changes.map((change) => [change.id, change.after]));
  const items = session.items.map((item) =>
    applied.has(item.id) ? { ...item, value: applied.get(item.id) } : item,
  );
  const restart = session.restart || items.some((item) => item.restart && applied.has(item.id));
  return { ...session, ...indexItems(items), receipt, restart, draft: {} };
}

export function restoreValues(session, record) {
  const patch = {};
  for (const change of record.changes) {
    const item = session.byId.get(change.id);
    if (item && !item.issue && change.path === item.path) patch[item.id] = change.before;
  }
  return patch;
}
