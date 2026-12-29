import { Info, RotateCcw, ChevronRight } from 'lucide-preact';
import { current } from '../domain/drafts.js';
import { differs, display, invalidReason, isRank } from '../domain/values.js';
import { show } from '../state/feedback.js';
import { connected, revert, session } from '../state/workspace.js';
import { NumberControl } from './NumberControl.jsx';
import { Switch } from './Switch.jsx';
import { TimerControl } from './TimerControl.jsx';

function caption(item, value, dirty) {
  if (item.issue) return item.hint;
  if (item.id === 'downlinkLoss') {
    const cost = Number((100 + 100 * Number(value)).toFixed(4));
    const lead = dirty ? '原值 ' + item.value : 'GTSWN';
    return lead + ' · 取电 100 EU，电网扣 ' + cost + ' EU';
  }
  if (isRank(item) && value === '') {
    return dirty ? '应用时移除此项，恢复继承' : '使用父组或模组的默认规则';
  }
  if (dirty) return '原值为 ' + display(item, item.value);
  if (item.id === 'fortuneLevel') {
    const option = session.value.byId.get('fortune');
    if (!option.issue && current(session.value, option).toLowerCase() === 'false') {
      return '开启突破限制后使用';
    }
  }
  return item.hint;
}

export function SettingRow({ item }) {
  const value = current(session.value, item);
  const dirty = connected.value && !item.issue && differs(item, value);
  const problem = dirty && invalidReason(item, value);
  const open = () => show('item', { item });
  const label = item.section === 'wand' ? item.mod : item.title;
  const Control = item.type === 'B' ? Switch : item.timer ? TimerControl : NumberControl;
  return (
    <div
      id={'setting-' + item.id}
      class={
        'setting' +
        (dirty ? ' edited' : '') +
        (problem ? ' has-error' : '') +
        (item.issue ? ' unavailable' : '')
      }
    >
      <button class="setting-info" title={item.reason || item.detail} onClick={open}>
        <span class="setting-label">
          <strong>{label}</strong>
          <Info size={13} />
        </span>
        <span class="caption">{problem || caption(item, value, dirty)}</span>
      </button>
      {dirty && (
        <button
          class="undo-one small-icon"
          title="恢复原值"
          aria-label={'恢复' + label + '原值'}
          onClick={() => revert(item.id)}
        >
          <RotateCcw size={14} />
        </button>
      )}
      {item.issue ? (
        <button class="issue-tag" onClick={open}>
          {item.issue}
          <ChevronRight size={14} />
        </button>
      ) : (
        <Control item={item} value={value} problem={problem} disabled={!connected.value} />
      )}
    </div>
  );
}
