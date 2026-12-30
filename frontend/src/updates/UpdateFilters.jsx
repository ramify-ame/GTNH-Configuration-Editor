import { Search, X } from 'lucide-preact';
import { filter, search, summary } from '../state/updates.js';

const groups = [
  ['all', '全部'],
  ['update', '可更新'],
  ['current', '已是最新'],
  ['attention', '需留意'],
];

function scrollToList(event) {
  const main = event.currentTarget.closest('main');
  const banner = main.querySelector('.mods-banner');
  const offset = banner.getBoundingClientRect().bottom - main.getBoundingClientRect().top;
  if (offset < 0) main.scrollTop += offset;
}

export function UpdateFilters() {
  return (
    <div class="group-toolbar update-filters">
      <nav class="page-tabs" aria-label="更新状态筛选">
        {groups.map(([group, label]) => (
          <button
            key={group}
            aria-pressed={filter.value === group}
            onClick={(event) => {
              filter.value = group;
              scrollToList(event);
            }}
          >
            {label}
            <span>{summary.value[group]}</span>
          </button>
        ))}
      </nav>
      <div class="mod-search">
        <Search size={15} />
        <input
          type="text"
          spellcheck={false}
          aria-label="搜索模组、资源包或仓库"
          placeholder="搜索项目或仓库"
          value={search.value}
          onInput={(event) => {
            search.value = event.currentTarget.value;
            scrollToList(event);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') search.value = '';
          }}
        />
        {search.value && (
          <button
            class="small-icon"
            aria-label="清除搜索"
            onClick={() => {
              search.value = '';
            }}
          >
            <X size={14} />
          </button>
        )}
      </div>
    </div>
  );
}
