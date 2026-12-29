import { CircleHelp, History, Monitor, Server } from 'lucide-preact';
import core from '../../assets/core.svg';
import { showBackups } from '../state/actions.js';
import { switchMode } from '../state/directories.js';
import { show } from '../state/feedback.js';
import { connected, mode, profiles } from '../state/workspace.js';

function Tab({ name, label, icon: Icon }) {
  const count = profiles[name].edits.value.length;
  return (
    <button
      class="tab"
      aria-pressed={mode.value === name}
      title={count ? label + '有 ' + count + ' 项待应用' : label}
      onClick={() => switchMode(name)}
    >
      <Icon size={17} />
      {label}
      {count > 0 && <span class="tab-dot" />}
    </button>
  );
}

export function Header() {
  return (
    <header class="top-bar">
      <div class="layout bar-inner">
        <div class="brand">
          <img src={core} alt="" width="39" height="39" draggable="false" />
          <strong>
            GTNH <span>配置助手</span>
          </strong>
          <small>v{APP_VERSION}</small>
        </div>
        <nav class="tabs" aria-label="配置目标">
          <Tab name="client" label="客户端" icon={Monitor} />
          <Tab name="server" label="服务端" icon={Server} />
        </nav>
        <div class="header-actions">
          <button
            class="quiet history-button"
            disabled={!connected.value}
            title={connected.value ? '查看此目录的备份' : '选择目录后可查看备份'}
            onClick={showBackups}
          >
            <History size={17} />
            备份记录
          </button>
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
