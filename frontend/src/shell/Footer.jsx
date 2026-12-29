import {
  ArrowRight,
  BookmarkPlus,
  Check,
  CheckCheck,
  CircleAlert,
  Eye,
  RotateCcw,
  ShieldCheck,
} from 'lucide-preact';
import { applyChanges } from '../state/actions.js';
import { openSave } from '../state/presets.js';
import { show } from '../state/feedback.js';
import {
  available,
  canApply,
  canSave,
  connected,
  invalid,
  isServer,
  pending,
  resetDraft,
  session,
} from '../state/workspace.js';

function Status() {
  const { receipt, restart } = session.value;
  const count = pending.value.length;
  if (!connected.value) {
    return (
      <div class="status">
        <Eye size={18} />
        <span>
          <b>默认值预览</b>选择目录后显示实际配置
        </span>
      </div>
    );
  }
  if (count) {
    const problem = invalid.value.length;
    return (
      <button
        class={'change-link' + (problem ? ' has-error' : '')}
        onClick={() => show('changes')}
      >
        {problem ? <CircleAlert size={18} /> : <i class="dot" />}
        {problem ? problem + ' 项需要调整' : count + ' 项待应用'}
        <span>查看更改</span>
        <ArrowRight size={15} />
      </button>
    );
  }
  if (receipt) {
    const note = restart
      ? '请完全重启' + (isServer.value ? '服务端' : '游戏') + '后生效'
      : '已自动备份原文件';
    return (
      <div class="status saved">
        <CheckCheck size={18} />
        <span>
          <b>已应用 {receipt.changes.length} 项</b>
          {note}
        </span>
      </div>
    );
  }
  if (!available.value) {
    return (
      <button class="change-link has-error" onClick={() => show('issues')}>
        <CircleAlert size={17} />
        没有可编辑的配置，查看原因
        <ArrowRight size={15} />
      </button>
    );
  }
  return (
    <div class="status">
      <ShieldCheck size={18} />
      <span>
        <b>未做更改</b>应用前自动备份原文件
      </span>
    </div>
  );
}

export function Footer() {
  const count = pending.value.length;
  return (
    <footer class="bottom-bar">
      <div class="layout footer-inner">
        <div aria-live="polite" class="status-wrap">
          <Status />
        </div>
        <div class="footer-actions">
          <button
            class="quiet save-button"
            disabled={!canSave.value}
            onClick={openSave}
            title={invalid.value.length ? '请先修正输入' : '将当前配置保存为可重复使用的预设'}
          >
            <BookmarkPlus size={16} />
            保存预设
          </button>
          <button
            class="quiet"
            disabled={!count}
            onClick={resetDraft}
            title="还原本次未应用的所有修改"
          >
            <RotateCcw size={16} />
            撤销更改
          </button>
          <button
            class="primary apply"
            disabled={!canApply.value}
            onClick={applyChanges}
            title="写入当前目录  Ctrl+S"
          >
            <Check size={18} strokeWidth={2.5} />
            应用更改
            {count > 0 && <span class="number">{count}</span>}
          </button>
        </div>
      </div>
    </footer>
  );
}
