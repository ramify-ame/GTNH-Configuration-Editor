import { Bookmark, BookmarkPlus, Check, Trash2 } from 'lucide-preact';
import { useState } from 'preact/hooks';
import { matchPreset } from '../../domain/presets.js';
import { deletePreset, loadPreset, openSave } from '../../state/presets.js';
import { canSave, connected, session } from '../../state/workspace.js';
import { Modal, Close } from '../Modal.jsx';
import { PresetPreview } from './PresetPreview.jsx';

function EmptyLibrary() {
  return (
    <Modal
      title="我的预设"
      icon={Bookmark}
      actions={
        <>
          <Close />
          {canSave.value && (
            <button class="primary" onClick={openSave}>
              <BookmarkPlus size={16} />
              保存预设
            </button>
          )}
        </>
      }
    >
      <div class="no-records">
        <Bookmark size={32} />
        <h3>还没有保存的预设</h3>
        <p>选择目录并调整配置，点击「保存预设」即可创建第一套预设。</p>
      </div>
    </Modal>
  );
}

export function PresetLibrary({ library }) {
  const [index, setIndex] = useState(0);
  if (!library.length) return <EmptyLibrary />;
  const preset = library[index];
  const match = connected.value ? matchPreset(session.value, preset) : null;
  const ready = match && match.rows.length > 0 && !match.rows.some((row) => row.problem);
  return (
    <Modal
      title={'我的预设 · ' + library.length}
      icon={Bookmark}
      wide
      actions={
        <>
          <button class="quiet delete-preset" onClick={() => deletePreset(preset.name)}>
            <Trash2 size={15} />
            删除预设
          </button>
          <Close />
          <button class="primary" disabled={!ready} onClick={() => loadPreset(match.rows)}>
            <Check size={16} />
            套用到面板
          </button>
        </>
      }
    >
      <div class="library">
        <nav class="library-list" aria-label="已保存的预设">
          {library.map((entry, i) => (
            <button key={entry.name} aria-pressed={index === i} onClick={() => setIndex(i)}>
              <strong>{entry.name}</strong>
              <span>{entry.entries.length} 项配置</span>
            </button>
          ))}
        </nav>
        <PresetPreview key={preset.name} preset={preset} match={match} />
      </div>
    </Modal>
  );
}
