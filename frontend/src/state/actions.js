import { restoreValues, withReceipt } from '../domain/drafts.js';
import { app, request } from './desktop.js';
import { closeDialog, confirmAction, notify, show } from './feedback.js';
import {
  canApply,
  isServer,
  pending,
  replaceSession,
  revealEdits,
  session,
  sideName,
} from './workspace.js';

export function applyChanges() {
  if (!canApply.value) return;
  closeDialog();
  const root = session.value.root;
  const changes = pending.value.map((edit) => edit.change);
  request(
    '应用更改',
    () => app.Apply(root, isServer.value, changes),
    (record) => {
      replaceSession(withReceipt(session.value, record));
      const count = new Set(record.changes.map((change) => change.path)).size;
      notify('已更新 ' + sideName.value + '的 ' + count + ' 个文件，原文件已备份');
    },
  );
}

export function showBackups() {
  request(
    '读取备份',
    () => app.Backups(session.value.root),
    (records) => show('backups', { records }),
  );
}

export function loadBackup(record) {
  const patch = restoreValues(session.value, record);
  const fill = () => {
    closeDialog();
    replaceSession({ ...session.value, draft: patch });
    revealEdits(pending.value);
    notify('已载入备份中的 ' + Object.keys(patch).length + ' 项旧值，尚未写入');
  };
  if (pending.value.length) {
    confirmAction(
      '用备份替换当前草稿？',
      '这会放弃当前' + sideName.value + '未应用的修改。载入后仍可继续编辑。',
      '载入旧值',
      fill,
    );
  } else {
    fill();
  }
}
