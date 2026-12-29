import { CopyButton } from '../../shell/CopyButton.jsx';
import { session } from '../../state/workspace.js';
import { durationProblem } from '../../domain/durations.js';

export function BackupNotes({ enabled, onlyClaimed, interval }) {
  const note = session.value.backupNotice;
  return (
    <div class="group-notes">
      {onlyClaimed === 'true' && (
        <p class="caution">仅备份已认领区块时，未认领区域可能无法恢复。</p>
      )}
      {enabled === 'true' && !durationProblem('backup', interval) && (
        <p class="backup-preview">每 {describeInterval(interval)} 备份一次</p>
      )}
      <p class={note ? 'caution' : ''}>
        {note || 'retention_policy 非空时优先于份数。容量上限也可能减少实际保留数量。'}
      </p>
    </div>
  );
}

function describeInterval(value) {
  const units = { s: '秒', m: '分钟', h: '小时', d: '天', w: '周' };
  const text = value.trim().toLowerCase();
  return Number(text.slice(0, -1)) + ' ' + units[text.at(-1)];
}

export function SleepRule({ value }) {
  if (!value || !/^\d+$/.test(value) || Number(value) > 100) return null;
  const command = '/gamerule playersSleepingPercentage ' + Number(value);
  return (
    <div class="group-notes">
      <p>已有世界请由服主在游戏内执行</p>
      <div class="command-line">
        <code>{command}</code>
        <CopyButton key={command} text={command} label="复制指令" />
      </div>
    </div>
  );
}

export function ChunkNotes({ claiming, loading }) {
  const active = claiming === 'true' && loading === 'true';
  return (
    <div class="group-notes">
      {claiming === 'false' && <p>认领已关闭，常加载和认领区块保护暂不生效。</p>}
      <p class={active ? 'caution' : ''}>
        {active ? '常加载已开放。' : ''}启用前请先分配每队额度，并评估离线时的机器负载。
      </p>
    </div>
  );
}
