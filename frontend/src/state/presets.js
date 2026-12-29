import { current } from '../domain/drafts.js';
import { makePreset } from '../domain/presets.js';
import { differs } from '../domain/values.js';
import { presetStore, request } from './desktop.js';
import { closeDialog, confirmAction, notify, show } from './feedback.js';
import { edit, pending, revealEdits, session } from './workspace.js';

function openPresets(kind) {
  request(
    '读取预设',
    () => presetStore.List(),
    (library) => show(kind, { library }),
  );
}

export function openLibrary() {
  openPresets('library');
}

export function openSave() {
  openPresets('save');
}

export function savePreset(name, rows, library) {
  const preset = makePreset(name, rows);
  const save = () => {
    closeDialog();
    request(
      '保存预设',
      () => presetStore.Save(preset),
      () => notify('已保存预设「' + preset.name + '」，共 ' + rows.length + ' 项'),
    );
  };
  if (library.some((entry) => entry.name === preset.name)) {
    confirmAction(
      '覆盖同名预设？',
      '「' + preset.name + '」原有的内容将被替换。',
      '覆盖预设',
      save,
    );
  } else {
    save();
  }
}

export function deletePreset(name) {
  confirmAction(
    '删除预设？',
    '将移除「' + name + '」，不影响已应用的配置。',
    '删除预设',
    () => {
      request(
        '删除预设',
        () => presetStore.Delete(name),
        (library) => show('library', { library }),
      );
    },
  );
}

export function loadPreset(rows) {
  const edits = rows.filter(
    ({ item, value }) => !item.issue && differs(item, value, current(session.value, item)),
  );
  if (!edits.length) {
    closeDialog();
    notify('当前配置与预设一致');
    return;
  }
  const patch = Object.fromEntries(edits.map(({ item, value }) => [item.id, value]));
  const fill = () => {
    closeDialog();
    edit(patch);
    revealEdits(edits);
    notify('已填入 ' + edits.length + ' 项，点击「应用更改」后写入');
  };
  const conflicts = pending.value.filter(({ item }) => item.id in patch).length;
  if (conflicts) {
    confirmAction(
      '替换草稿中的 ' + conflicts + ' 项修改？',
      '预设只会替换相同选项的待应用值，其他修改保持不变。',
      '套用预设',
      fill,
    );
  } else {
    fill();
  }
}
