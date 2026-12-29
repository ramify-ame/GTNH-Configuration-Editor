import { Users } from 'lucide-preact';
import { isRank } from '../../domain/values.js';
import { connected, edit, pending, selectRank, session } from '../../state/workspace.js';
import { Group } from '../Group.jsx';

function RankChoice() {
  const { ranks, rank } = session.value;
  const counts = new Map();
  for (const { item } of pending.value) {
    if (isRank(item)) counts.set(item.group, (counts.get(item.group) || 0) + 1);
  }
  return (
    <select
      class="choice rank-picker"
      aria-label="选择权限组"
      value={rank}
      onChange={(event) => selectRank(event.currentTarget.value)}
    >
      {Array.from(ranks.keys(), (name) => (
        <option key={name} value={name}>
          {name}
          {counts.has(name) ? ' · ' + counts.get(name) + ' 项待应用' : ''}
        </option>
      ))}
    </select>
  );
}

export function RankSettings({ enabled, home }) {
  const { ranks, rank } = session.value;
  const rows = ranks.get(rank);
  return (
    <Group id="su-rank" title="权限组设置" icon={Users} action={<RankChoice />} rows={rows}>
      {rows.some((item) => !item.issue) && (
        <div class="group-notes">
          {enabled === 'false' && (
            <p class="caution">
              权限组已关闭，开启后这些设置才会生效。
              {connected.value && (
                <button
                  class="inline-link"
                  onClick={() => edit({ 'su.ranks.enabled': 'true' })}
                >
                  启用权限组
                </button>
              )}
            </p>
          )}
          {home === 'false' && <p>家园指令已关闭，家园设置会在开启 /home 后生效。</p>}
          <p>只修改所选组。留空或选择「未单设」可移除该条设置，恢复继承。</p>
          <p>单人开启作弊时通常使用 admin。多组玩家的同名权限以高优先级组为准。</p>
        </div>
      )}
    </Group>
  );
}
