import { Bookmark, ChevronDown, ServerCog, SlidersHorizontal, Sparkles } from 'lucide-preact';
import { isUtility } from '../domain/values.js';
import { show } from '../state/feedback.js';
import { loadPreset, openLibrary } from '../state/presets.js';
import { connected, pending, suggestions, utilities } from '../state/workspace.js';

function PageButton({ serverUtilities, icon: Icon, children }) {
  const edits = pending.value.filter(({ item }) => isUtility(item) === serverUtilities);
  const selected = utilities.value === serverUtilities;
  function select(event) {
    utilities.value = serverUtilities;
    event.currentTarget.closest('main').scrollTop = 0;
  }
  return (
    <button aria-pressed={selected} onClick={select}>
      <Icon size={16} />
      {children}
      {edits.length > 0 && (
        <span class={edits.some(({ problem }) => problem) ? 'problem' : ''}>
          {edits.length}
        </span>
      )}
    </button>
  );
}

export function SettingsNav() {
  const rows = suggestions.value;
  const ready = connected.value && rows.some(({ item }) => !item.issue);
  return (
    <div class="group-toolbar">
      <nav class="page-tabs" aria-label="设置页面">
        <PageButton serverUtilities={false} icon={SlidersHorizontal}>
          常规模组
        </PageButton>
        <PageButton serverUtilities={true} icon={ServerCog}>
          ServerUtilities
        </PageButton>
      </nav>
      <div class="preset-actions">
        {utilities.value ? (
          <button class="utility-preset" onClick={() => show('preset')}>
            <Sparkles size={14} />
            服主预设
          </button>
        ) : (
          <div class="suggestions">
            <button
              onClick={() => loadPreset(rows)}
              disabled={!ready}
              title="填入污染、赠杖、挖掘和火把预设"
            >
              <Sparkles size={14} />
              填入预设
            </button>
            <button
              onClick={() => show('preset')}
              aria-label="查看预设明细"
              title="查看预设明细"
            >
              <ChevronDown size={15} />
            </button>
          </div>
        )}
        <button class="my-presets" onClick={openLibrary}>
          <Bookmark size={15} />
          我的预设
        </button>
      </div>
    </div>
  );
}
