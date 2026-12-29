import { Clock3 } from 'lucide-preact';
import { finishInput, inputProps } from './input.js';

export function TimerControl({ item, value, problem, disabled }) {
  return (
    <label class="time-control" title={item.detail}>
      <Clock3 size={14} />
      <input
        {...inputProps(item)}
        value={value}
        disabled={disabled}
        aria-invalid={Boolean(problem)}
        onKeyDown={(event) => finishInput(event, item)}
      />
    </label>
  );
}
