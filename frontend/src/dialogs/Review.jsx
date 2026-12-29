import { Check, ListChecks, Power, Sparkles } from 'lucide-preact';
import { current } from '../domain/drafts.js';
import { applyChanges } from '../state/actions.js';
import { loadPreset } from '../state/presets.js';
import {
  canApply,
  connected,
  isServer,
  pending,
  session,
  sideName,
  suggestions,
  utilities,
} from '../state/workspace.js';
import { Modal, Close } from './Modal.jsx';
import { ReviewRows } from './ReviewRows.jsx';

export function Changes() {
  const edits = pending.value;
  const files = new Set(edits.map((edit) => edit.item.path)).size;
  const restart = edits.some((edit) => edit.item.restart);
  return (
    <Modal
      title={'待应用的更改 · ' + sideName.value}
      icon={ListChecks}
      actions={
        <>
          <Close>继续编辑</Close>
          <button class="primary" disabled={!canApply.value} onClick={applyChanges}>
            <Check size={16} />
            应用更改
          </button>
        </>
      }
    >
      <p>将备份并更新 {files} 个文件。点击名称可跳转到对应设置。</p>
      <code class="directory">{session.value.root}</code>
      <ReviewRows rows={edits} editable />
      {restart && (
        <p class="note">
          <Power size={15} />
          请在应用后完全重启{isServer.value ? '服务端' : '游戏'}，使这些配置生效。
        </p>
      )}
    </Modal>
  );
}

export function Preset() {
  const rows = suggestions.value.map(({ item, value }) => ({
    item,
    value,
    before: current(session.value, item),
  }));
  return (
    <Modal
      title={utilities.value ? '服主预设' : '便捷预设'}
      icon={Sparkles}
      actions={
        <>
          <Close />
          <button
            class="primary"
            onClick={() => loadPreset(rows)}
            disabled={!connected.value || !rows.some(({ item }) => !item.issue)}
          >
            填入预设
          </button>
        </>
      }
    >
      <p>
        {utilities.value
          ? '每 30 分钟备份一次，保留 24 份，允许空服备份。新世界睡眠比例改为 25%，同时启用权限组。'
          : '关闭污染与首次赠杖，调整连锁挖掘和加速火把参数。第一人称动画、电网和收纳保持原值。'}
      </p>
      <p>仅填入可用项，点击「应用更改」才会写入。</p>
      <ReviewRows rows={rows} />
      <p class="note">
        {utilities.value
          ? '请确认磁盘空间和权限组规则。此预设保留区块认领、常加载、传送指令和各组配额的当前设置。'
          : '时运等级上限的实际效果取决于 EZMiner 版本。请在修改后完全重启游戏或服务端。'}
      </p>
    </Modal>
  );
}
