import { CornerUpLeft, FolderInput, FolderOpen, RefreshCw } from 'lucide-preact';
import { chooseMods, inventory, scanMods, stage } from '../state/updates.js';
import { session, sideName } from '../state/workspace.js';

export function UpdateBanner() {
  const { folder, rows, skipped } = inventory.value;
  const locked = stage.value !== 'idle';
  const instance = session.value.root;
  const showInstance = instance && folder !== instance + '\\mods';
  const showDefault = DEFAULT_MOD_DIRECTORY && DEFAULT_MOD_DIRECTORY !== folder;
  return (
    <section class="banner loaded mods-banner" aria-label="模组与资源包查询目录">
      <div class="landscape" />
      <div class="banner-info">
        <div class="instance-line">
          <h1>模组更新</h1>
          {rows.length > 0 && (
            <span class="read-status">
              <i />
              已识别 {rows.length} 项
            </span>
          )}
          {skipped.length > 0 && <span class="skip-count">已跳过 {skipped.length} 项</span>}
        </div>
        {folder ? (
          <p class="path" dir="rtl" title={folder}>
            <bdi>{folder}</bdi>
          </p>
        ) : (
          <p class="guide">读取本地模组和资源包，点击「一键查询」查看 GitHub 上的新版本。</p>
        )}
        <div class="directory-actions">
          <button
            class={folder ? 'secondary' : 'primary'}
            onClick={chooseMods}
            disabled={locked}
            title="选择模组、资源包或游戏实例目录  Ctrl+O"
          >
            <FolderOpen size={16} />
            {folder ? '更换目录' : '选择目录'}
          </button>
          {folder && (
            <button
              class="secondary"
              onClick={() => scanMods(folder)}
              disabled={locked}
              title="只重新读取本地文件  F5"
            >
              <RefreshCw size={14} />
              重新扫描
            </button>
          )}
          {showInstance && (
            <button
              class="secondary"
              onClick={() => scanMods(instance)}
              disabled={locked}
              title={instance}
            >
              <FolderInput size={15} />
              使用{sideName.value}目录
            </button>
          )}
          {showDefault && (
            <button
              class="small-icon"
              onClick={() => scanMods(DEFAULT_MOD_DIRECTORY)}
              disabled={locked}
              aria-label="恢复默认查询目录"
              title={'恢复默认目录  ' + DEFAULT_MOD_DIRECTORY}
            >
              <CornerUpLeft size={16} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
