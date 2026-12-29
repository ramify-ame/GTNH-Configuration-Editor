import { History, ArchiveRestore } from 'lucide-preact';
import { restoreValues } from '../domain/drafts.js';
import { absolutePath } from '../domain/values.js';
import { loadBackup } from '../state/actions.js';
import { session } from '../state/workspace.js';
import { CopyButton } from '../shell/CopyButton.jsx';
import { ReviewRows } from './ReviewRows.jsx';
import { Modal, Close } from './Modal.jsx';

function Record({ record, open, base }) {
  const patch = restoreValues(session.value, record);
  const rows = Object.entries(patch).map(([id, value]) => ({
    item: session.value.byId.get(id),
    value,
  }));
  const count = rows.length;
  const skipped = record.changes.length - count;
  return (
    <details class="record" open={open}>
      <summary>
        {record.time} <span>{record.changes.length} 项修改</span>
      </summary>
      <div>
        <ReviewRows rows={rows} />
        {skipped > 0 && <p class="note">有 {skipped} 项与当前文件或端别不匹配，将跳过。</p>}
        <div class="label-line">
          <CopyButton text={absolutePath(base, record.folder)} />
          <button class="secondary" onClick={() => loadBackup(record)} disabled={!count}>
            <ArchiveRestore size={15} />
            载入旧值
          </button>
        </div>
      </div>
    </details>
  );
}

export function Backups({ records }) {
  const dir = absolutePath(session.value.root, '.gtnh-config-backups');
  return (
    <Modal title="备份记录" icon={History} actions={<Close />}>
      {records.length ? (
        <>
          <p>
            最近 20
            次备份。箭头从文件当前值指向备份旧值。载入后可继续编辑，点击「应用更改」才会写入。
          </p>
          {records.map((record, index) => (
            <Record key={record.folder} record={record} base={dir} open={index === 0} />
          ))}
        </>
      ) : (
        <div class="no-records">
          <History size={32} />
          <h3>此目录还没有备份</h3>
          <p>首次应用更改时，程序会自动保存涉及的原文件。</p>
        </div>
      )}
      <div class="label-line">
        <strong>备份目录</strong>
        <CopyButton text={dir} />
      </div>
      <code class="directory">{dir}</code>
    </Modal>
  );
}
