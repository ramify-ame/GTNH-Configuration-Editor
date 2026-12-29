import { computed, signal } from '@preact/signals';
import { createSession, pendingEdits, undo, withValues } from '../domain/drafts.js';
import { suggestedRows } from '../domain/presets.js';
import { isRank, isUtility } from '../domain/values.js';

function profile() {
  const state = signal(createSession({ root: '', items: [] }));
  return { state, edits: computed(() => pendingEdits(state.value)) };
}

export const profiles = { client: profile(), server: profile() };
export const mode = signal('client');
export const isServer = computed(() => mode.value === 'server');
export const sideName = computed(() => (isServer.value ? '服务端' : '客户端'));
export const session = computed(() => profiles[mode.value].state.value);
export const connected = computed(() => Boolean(session.value.root));
const items = computed(() => session.value.items);
export const issues = computed(() => items.value.filter((item) => item.issue));
export const available = computed(() => items.value.length - issues.value.length);
export const pending = computed(() => profiles[mode.value].edits.value);
export const invalid = computed(() => pending.value.filter((edit) => edit.problem));
export const hasDrafts = computed(() =>
  Object.values(profiles).some(({ edits }) => edits.value.length > 0),
);
export const busy = signal('');
export const canApply = computed(
  () =>
    connected.value && !busy.value && pending.value.length > 0 && invalid.value.length === 0,
);
export const canSave = computed(
  () => connected.value && available.value > 0 && invalid.value.length === 0,
);

export const utilities = signal(false);
export const suggestions = computed(() => suggestedRows(items.value, utilities.value));

export function replaceSession(next) {
  profiles[mode.value].state.value = next;
}

export function selectRank(rank) {
  replaceSession({ ...session.value, rank });
}

export function edit(patch) {
  replaceSession(withValues(session.value, patch));
}

export function revert(id) {
  replaceSession(undo(session.value, id));
}

export function resetDraft() {
  replaceSession({ ...session.value, draft: {} });
}

export function revealEdits(rows) {
  if (rows.length && rows.every(({ item }) => isUtility(item) === isUtility(rows[0].item))) {
    utilities.value = isUtility(rows[0].item);
  }
  const first = rows.find(({ item }) => isRank(item));
  if (first) selectRank(first.item.group);
}
