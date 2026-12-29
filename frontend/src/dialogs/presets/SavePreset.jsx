import { BookmarkPlus, Check } from 'lucide-preact';
import { useMemo, useState } from 'preact/hooks';
import { saveChoices } from '../../domain/presets.js';
import { display, sourceName } from '../../domain/values.js';
import { savePreset } from '../../state/presets.js';
import { pending, session, sideName } from '../../state/workspace.js';
import { Modal, Close } from '../Modal.jsx';

function Selection({ rows, excluded, onChange }) {
  function toggle(id) {
    const next = new Set(excluded);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    onChange(next);
  }
  return (
    <div class="selection">
      <div class="selection-bar">
        <span>
          已选 {rows.length - excluded.size} / {rows.length} 项
        </span>
        <button type="button" class="inline-link" onClick={() => onChange(new Set())}>
          全选
        </button>
        <button
          type="button"
          class="inline-link"
          onClick={() => onChange(new Set(rows.map(({ item }) => item.id)))}
        >
          清空选择
        </button>
      </div>
      {rows.map(({ item, value }) => (
        <label key={item.id} class="selection-row">
          <input
            type="checkbox"
            checked={!excluded.has(item.id)}
            onChange={() => toggle(item.id)}
          />
          <span class="review-label">
            <strong>{item.title}</strong>
            <span>{sourceName(item)}</span>
          </span>
          <b>{display(item, value)}</b>
        </label>
      ))}
    </div>
  );
}

export function SavePreset({ library }) {
  const [name, setName] = useState('');
  const [index, setIndex] = useState(0);
  const [excluded, setExcluded] = useState(new Set());
  const choices = useMemo(
    () => saveChoices(session.value, pending.value),
    [session.value, pending.value],
  );
  const { rows } = choices[index];
  const count = rows.length - excluded.size;
  const ready = name.trim() !== '' && count > 0;
  const overwrite = library.some((preset) => preset.name === name.trim());
  function submit(event) {
    event.preventDefault();
    if (!ready) return;
    savePreset(
      name,
      rows.filter(({ item }) => !excluded.has(item.id)),
      library,
    );
  }
  return (
    <Modal
      title="保存预设"
      icon={BookmarkPlus}
      actions={
        <>
          <Close>取消</Close>
          <button class="primary" type="submit" form="save-preset" disabled={!ready}>
            <Check size={16} />
            {overwrite ? '覆盖预设' : '保存预设'} · {count}
          </button>
        </>
      }
    >
      <form id="save-preset" onSubmit={submit}>
        <label class="name-label" for="preset-name">
          预设名称
        </label>
        <input
          autoFocus
          class="name-input"
          id="preset-name"
          list="preset-names"
          placeholder="例如，两人联机 · 周末存档"
          value={name}
          onInput={(event) => setName(event.currentTarget.value)}
          autoComplete="off"
        />
        <datalist id="preset-names">
          {library.map((preset) => (
            <option key={preset.name} value={preset.name} />
          ))}
        </datalist>
        <p>只保存勾选的{sideName.value}配置，可在其他实例套用。保存预设不会改动游戏文件。</p>
        <div class="choice-tabs" role="group" aria-label="选择保存范围">
          {choices.map((choice, i) => (
            <button
              type="button"
              key={choice.id}
              aria-pressed={i === index}
              onClick={() => {
                setIndex(i);
                setExcluded(new Set());
              }}
            >
              {choice.label}
            </button>
          ))}
        </div>
        <Selection rows={rows} excluded={excluded} onChange={setExcluded} />
      </form>
    </Modal>
  );
}
