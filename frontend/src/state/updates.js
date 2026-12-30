import { batch, computed, signal } from '@preact/signals';
import { summarize, visibleRows } from '../domain/updates.js';
import { app, request, runtime } from './desktop.js';
import { session } from './workspace.js';

const folderKey = 'gtnh.mods.folder';
const empty = { folder: '', rows: [], skipped: [] };
export const updatesOpen = signal(false);
export const inventory = signal(empty);
export const scanError = signal('');
export const stage = signal('idle');
export const checking = computed(() => stage.value === 'query' || stage.value === 'stopping');
export const filter = signal('all');
export const search = signal('');
export const summary = computed(() => summarize(inventory.value.rows));
export const matches = computed(() =>
  visibleRows(inventory.value.rows, filter.value, search.value, checking.value),
);

export function openUpdates() {
  updatesOpen.value = true;
  if (inventory.value.folder || stage.value !== 'idle') return;
  const initial =
    localStorage.getItem(folderKey) || DEFAULT_MOD_DIRECTORY || session.value.root;
  if (initial) scanMods(initial);
}

export function chooseMods() {
  if (stage.value !== 'idle') return;
  request(
    '选择查询目录',
    () => app.ChooseModDirectory(),
    (folder) => {
      if (folder) scanMods(folder);
    },
  );
}

export function scanMods(folder, online = false) {
  if (stage.value !== 'idle' || !folder) return;
  const changed = folder !== inventory.value.folder;
  batch(() => {
    stage.value = 'reading';
    scanError.value = '';
    filter.value = 'all';
    if (changed) {
      search.value = '';
      inventory.value = { ...empty, folder };
    }
  });
  app.ModUpdates(folder, online).then(
    (result) => {
      batch(() => {
        inventory.value = result;
        stage.value = 'idle';
      });
      localStorage.setItem(folderKey, result.folder);
    },
    (error) => {
      batch(() => {
        scanError.value = error.message || String(error);
        inventory.value = { ...empty, folder };
        stage.value = 'idle';
      });
    },
  );
}

export function stopQuery() {
  stage.value = 'stopping';
  runtime.EventsEmit('stop-mod-query');
}

export function listenForUpdates() {
  runtime.EventsOn('mods-found', (report) => {
    if (stage.value !== 'reading') return;
    batch(() => {
      inventory.value = report;
      stage.value = 'query';
    });
  });
  runtime.EventsOn('mod-checked', (row) => {
    if (!checking.value) return;
    const { rows } = inventory.value;
    inventory.value = {
      ...inventory.value,
      rows: rows.map((item) => (item.path === row.path ? row : item)),
    };
  });
}
