import { isRank } from '../domain/values.js';
import { edit } from '../state/workspace.js';

export function Switch({ item, value, disabled }) {
  const enabled = value.toLowerCase() === 'true';
  if (isRank(item)) {
    return (
      <select
        class="choice rank-switch"
        aria-label={item.title}
        value={value.toLowerCase()}
        disabled={disabled}
        onChange={(event) => edit({ [item.id]: event.currentTarget.value })}
      >
        <option value="">未单设</option>
        <option value="true">开启</option>
        <option value="false">关闭</option>
      </select>
    );
  }
  return (
    <button
      type="button"
      class="switch"
      role="switch"
      aria-checked={enabled}
      aria-label={item.mod + ' · ' + item.title}
      disabled={disabled}
      onClick={() => edit({ [item.id]: String(!enabled) })}
    >
      <span>{enabled ? '开启' : '关闭'}</span>
      <i class="track">
        <i />
      </i>
    </button>
  );
}
