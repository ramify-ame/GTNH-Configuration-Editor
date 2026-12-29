import { Minus, Plus } from 'lucide-preact';
import { shifted } from '../domain/values.js';
import { edit } from '../state/workspace.js';
import { finishInput, inputProps } from './input.js';

export function NumberControl({ item, value, problem, disabled }) {
  const { min, max } = item.range;
  const blocked = disabled || Boolean(problem && value);
  const step = (direction) => {
    if (!blocked) edit({ [item.id]: shifted(item, value, direction) });
  };
  const keyDown = (event) => {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      step(event.key === 'ArrowUp' ? 1 : -1);
    } else {
      finishInput(event, item);
    }
  };
  return (
    <div
      class={'stepper' + (disabled ? ' locked' : '')}
      title={item.title + ' · ' + min + ' 至 ' + max}
    >
      <button
        aria-label={'减少' + item.title}
        onClick={() => step(-1)}
        disabled={blocked || (value !== '' && Number(value) <= min)}
      >
        <Minus size={14} />
      </button>
      <input
        {...inputProps(item)}
        value={value}
        inputMode={item.type === 'I' ? 'numeric' : 'decimal'}
        role="spinbutton"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={problem || !value ? undefined : value}
        aria-invalid={Boolean(problem)}
        disabled={disabled}
        onKeyDown={keyDown}
      />
      <button
        aria-label={'增加' + item.title}
        onClick={() => step(1)}
        disabled={blocked || (value !== '' && Number(value) >= max)}
      >
        <Plus size={14} />
      </button>
    </div>
  );
}
