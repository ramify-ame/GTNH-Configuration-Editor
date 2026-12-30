import { FolderSearch, PackageSearch } from 'lucide-preact';
import { useState } from 'preact/hooks';
import { filter, inventory, matches, scanError, search, stage } from '../state/updates.js';
import { UpdateBanner } from './UpdateBanner.jsx';
import { UpdateFilters } from './UpdateFilters.jsx';
import { Versions } from './Versions.jsx';
import { UpdateFooter } from './UpdateFooter.jsx';

function EmptyList() {
  const { folder, rows } = inventory.value;
  if (stage.value === 'reading') return <p class="mods-empty">正在读取模组…</p>;
  if (rows.length) {
    return (
      <div class="mods-empty">
        <PackageSearch size={29} />
        <h2>没有符合条件的模组</h2>
        <button
          class="inline-link"
          onClick={() => {
            filter.value = 'all';
            search.value = '';
          }}
        >
          清除筛选
        </button>
      </div>
    );
  }
  return (
    <div class="mods-empty">
      <FolderSearch size={29} />
      <h2>
        {scanError.value ? '读取目录失败' : folder ? '没有找到已收录的模组' : '拖入模组文件夹'}
      </h2>
      <p class="preserve">
        {scanError.value ||
          '可选择「模组」、mods 或游戏实例。助手会读取子目录中的 JAR 和 OOU 脚本包。'}
      </p>
    </div>
  );
}

function SkippedFiles() {
  const [expanded, setExpanded] = useState(false);
  const { skipped } = inventory.value;
  if (!skipped.length) return null;
  return (
    <details class="skipped-mods" onToggle={(event) => setExpanded(event.currentTarget.open)}>
      <summary>未收录或非运行包的 JAR · {skipped.length} 个文件</summary>
      <p>这些文件没有对应的更新规则，本次查询会跳过。</p>
      {expanded && (
        <ul>
          {skipped.map((path) => (
            <li key={path}>
              <code>{path}</code>
            </li>
          ))}
        </ul>
      )}
    </details>
  );
}

export function UpdatesPage() {
  return (
    <>
      <main class="scroll-area">
        <div class="layout content updates">
          <UpdateBanner />
          {inventory.value.rows.length > 0 && <UpdateFilters />}
          {matches.value.length ? <Versions rows={matches.value} /> : <EmptyList />}
          <SkippedFiles />
        </div>
      </main>
      <UpdateFooter />
    </>
  );
}
