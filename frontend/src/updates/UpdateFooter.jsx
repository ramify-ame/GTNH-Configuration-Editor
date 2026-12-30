import { Cloud, FolderOpen, RefreshCw, Square } from 'lucide-preact';
import { updateList } from '../domain/updates.js';
import { CopyButton } from '../shell/CopyButton.jsx';
import {
  checking,
  chooseMods,
  inventory,
  scanMods,
  stage,
  stopQuery,
  summary,
} from '../state/updates.js';

function QueryStatus() {
  const { all, ready, stopped, update, failed } = summary.value;
  const progress = all - ready - stopped;
  if (checking.value) {
    return (
      <div class="query-progress">
        <progress value={progress} max={all || 1} />
        <span>
          已查询 {progress} / {all}
        </span>
        {update > 0 && <b>{update} 项可更新</b>}
      </div>
    );
  }
  const label = stopped ? '查询已停止' : failed ? failed + ' 项查询失败' : update + ' 项可更新';
  return (
    <div class="status">
      <Cloud size={18} />
      {!all || all === ready ? (
        <span>
          <b>仅查询版本</b>连接 GitHub，不会修改本地文件
        </span>
      ) : (
        <span>
          <b>{label}</b>成功结果保留 5 分钟
        </span>
      )}
    </div>
  );
}

function QueryButton() {
  const folder = inventory.value.folder;
  if (checking.value)
    return (
      <button class="secondary apply" onClick={stopQuery} disabled={stage.value === 'stopping'}>
        <Square size={15} />
        {stage.value === 'stopping' ? '正在停止' : '停止查询'}
      </button>
    );
  if (!summary.value.all && stage.value !== 'reading')
    return (
      <button class="primary apply" onClick={chooseMods}>
        <FolderOpen size={17} />
        选择目录
      </button>
    );
  return (
    <button
      class="primary apply"
      onClick={() => scanMods(folder, true)}
      disabled={stage.value === 'reading'}
      title="重新读取本地文件并查询 GitHub"
    >
      <RefreshCw class={stage.value === 'reading' ? 'spin' : ''} size={16} />
      {stage.value === 'reading' ? '读取中…' : '一键查询'}
    </button>
  );
}

export function UpdateFooter() {
  const text = !checking.value && summary.value.update ? updateList(inventory.value.rows) : '';
  return (
    <footer class="bottom-bar">
      <div class="layout footer-inner">
        <div aria-live="polite">
          <QueryStatus />
        </div>
        <div class="footer-actions">
          {text && <CopyButton key={text} text={text} label="复制更新清单" />}
          <QueryButton />
        </div>
      </div>
    </footer>
  );
}
