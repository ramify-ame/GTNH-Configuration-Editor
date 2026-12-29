import { ReviewRows } from '../ReviewRows.jsx';

function SavedEntries({ entries }) {
  return (
    <ul class="table saved-entries">
      {entries.map((entry) => (
        <li key={entry.id}>
          <div class="review-label">
            <strong>{entry.label}</strong>
            {entry.reason && <span>{entry.reason}</span>}
          </div>
          <code>{entry.value || '未单设'}</code>
        </li>
      ))}
    </ul>
  );
}

export function PresetPreview({ preset, match }) {
  if (!match) {
    return (
      <div class="preset-preview">
        <h3>{preset.name}</h3>
        <p>选择实例目录后，可以查看差异并套用预设。</p>
        <SavedEntries entries={preset.entries} />
      </div>
    );
  }
  const { rows, unchanged, skipped } = match;
  return (
    <div class="preset-preview">
      <h3>{preset.name}</h3>
      <p>
        <b>{rows.length} 项更改</b> · {unchanged.length} 项相同 · {skipped.length} 项跳过
      </p>
      {rows.length > 0 && <ReviewRows rows={rows} />}
      {skipped.length > 0 && (
        <details class="preview-details" open={rows.length === 0}>
          <summary>当前目录无法套用的项目</summary>
          <SavedEntries entries={skipped} />
        </details>
      )}
      {unchanged.length > 0 && (
        <details class="preview-details" open={rows.length === 0}>
          <summary>已与预设一致的项目</summary>
          <ReviewRows rows={unchanged} compare={false} />
        </details>
      )}
      {rows.length > 0 && (
        <p class="note">
          箭头从面板当前值指向预设值。套用后可以继续编辑，点击「应用更改」才会写入。
        </p>
      )}
    </div>
  );
}
