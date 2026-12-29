import { edit, revert } from '../state/workspace.js';

export function inputProps(item) {
  return {
    spellcheck: false,
    'aria-label': item.title,
    placeholder: item.section === 'su-rank' ? '未单设' : item.default,
    onInput(event) {
      const text = event.currentTarget.value.normalize('NFKC').replace(',', '.');
      edit({ [item.id]: text });
    },
    onFocus(event) {
      event.currentTarget.select();
    },
  };
}

export function finishInput(event, item) {
  if (event.key === 'Escape') {
    event.preventDefault();
    revert(item.id);
    event.currentTarget.blur();
  } else if (event.key === 'Enter') {
    event.currentTarget.blur();
  }
}
