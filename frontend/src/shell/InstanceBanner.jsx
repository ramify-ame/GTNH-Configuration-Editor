import { FolderOpen, RefreshCw, ChevronRight, FolderX } from 'lucide-preact';
import { chooseDirectory, openDirectory } from '../state/directories.js';
import { show } from '../state/feedback.js';
import {
  available,
  connected,
  isServer,
  issues,
  session,
  sideName,
} from '../state/workspace.js';

function folderTitle(root) {
  const pieces = root.split(/[\\/]/).filter(Boolean);
  const last = pieces.at(-1);
  return last === '.minecraft' && pieces.length > 1
    ? pieces.at(-2) + ' / ' + last
    : last || root;
}

function ReadStatus() {
  const missing = issues.value.length;
  const status = available.value + ' / ' + session.value.items.length + ' 项可用';
  if (!missing)
    return (
      <span class="read-status">
        <i />
        {status}
      </span>
    );
  return (
    <button
      class="read-status partial"
      title="查看无法修改的项目"
      onClick={() => show('issues')}
    >
      <i />
      {status}
      <ChevronRight size={14} />
    </button>
  );
}

export function InstanceBanner() {
  const { root } = session.value;
  const ready = connected.value;
  const example = isServer.value
    ? '拖入服务端根目录，或选择包含 config 或 serverutilities 的文件夹。'
    : '拖入 .minecraft 文件夹，或选择启动器的版本实例目录。';
  return (
    <section class={'banner' + (ready ? ' loaded' : '')} aria-label="实例目录">
      <div class="landscape" />
      <div class="banner-info">
        <div class="instance-line">
          <h1 title={root}>{ready ? folderTitle(root) : '载入' + sideName.value + '配置'}</h1>
          {ready && <ReadStatus />}
        </div>
        <p class={ready ? 'path' : 'guide'} title={ready ? root : example}>
          {ready ? root : example}
        </p>
        <div class="directory-actions">
          <button
            class={ready ? 'secondary' : 'primary'}
            onClick={chooseDirectory}
            title="选择游戏文件夹  Ctrl+O"
          >
            <FolderOpen size={16} />
            {ready ? '更换目录' : '选择目录'}
          </button>
          {ready && (
            <>
              <button
                class="secondary"
                onClick={() => openDirectory(root)}
                title="从磁盘重新读取配置  F5"
              >
                <RefreshCw size={14} />
                重新加载
              </button>
              <button
                class="small-icon"
                title="从面板移除这个目录，不删除文件"
                aria-label="移除目录"
                onClick={() => openDirectory('')}
              >
                <FolderX size={16} />
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
