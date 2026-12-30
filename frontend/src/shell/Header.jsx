import {
  BookOpen,
  CircleHelp,
  History,
  LoaderCircle,
  Monitor,
  PackageSearch,
  Server,
} from 'lucide-preact';
import core from '../../assets/core.svg';
import { showBackups } from '../state/actions.js';
import { switchMode } from '../state/directories.js';
import { show } from '../state/feedback.js';
import { runtime } from '../state/desktop.js';
import { checking, openUpdates, summary, updatesOpen } from '../state/updates.js';
import { connected, mode, profiles } from '../state/workspace.js';

function Tab({ name, label, icon: Icon }) {
  const count = profiles[name].edits.value.length;
  function select() {
    updatesOpen.value = false;
    switchMode(name);
  }
  return (
    <button
      class="tab"
      aria-pressed={!updatesOpen.value && mode.value === name}
      title={count ? label + '有 ' + count + ' 项待应用' : label}
      onClick={select}
    >
      <Icon size={17} />
      {label}
      {count > 0 && <span class="tab-dot" />}
    </button>
  );
}

function UpdateTab() {
  const count = summary.value.update;
  return (
    <button class="tab" aria-pressed={updatesOpen.value} onClick={openUpdates}>
      {checking.value ? <LoaderCircle class="spin" size={16} /> : <PackageSearch size={17} />}
      模组更新
      {count > 0 && <span class="tab-count">{count}</span>}
    </button>
  );
}

function HeaderAction() {
  if (updatesOpen.value) {
    return (
      <button
        class="quiet history-button"
        title="在浏览器打开 GTNH 中文维基的可添加 MOD 页面"
        onClick={() =>
          runtime.BrowserOpenURL(
            'https://gtnh.huijiwiki.com/wiki/%E5%8F%AF%E6%B7%BB%E5%8A%A0MOD',
          )
        }
      >
        <BookOpen size={17} />
        模组维基
      </button>
    );
  }
  return (
    <button
      class="quiet history-button"
      disabled={!connected.value}
      title={connected.value ? '查看此目录的备份' : '选择目录后可查看备份'}
      onClick={showBackups}
    >
      <History size={17} />
      备份记录
    </button>
  );
}

export function Header() {
  return (
    <header class="top-bar">
      <div class="layout bar-inner">
        <div class="brand">
          <img src={core} alt="" width="39" height="39" draggable="false" />
          <div class="brand-title">
            <strong>
              GTNH <span>配置助手</span>
            </strong>
            <small>
              v{APP_VERSION} · 作者 {APP_AUTHOR}
            </small>
          </div>
        </div>
        <nav class="tabs" aria-label="功能页面">
          <Tab name="client" label="客户端" icon={Monitor} />
          <Tab name="server" label="服务端" icon={Server} />
          <UpdateTab />
        </nav>
        <div class="header-actions">
          <HeaderAction />
          <i class="separator" />
          <button
            class="small-icon"
            aria-label="使用说明与关于"
            title="使用说明与关于"
            onClick={() => show('help')}
          >
            <CircleHelp size={19} />
          </button>
        </div>
      </div>
    </header>
  );
}
