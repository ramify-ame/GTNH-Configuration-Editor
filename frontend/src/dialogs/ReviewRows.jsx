import { ArrowRight } from 'lucide-preact';
import { display, sourceName } from '../domain/values.js';
import { closeDialog } from '../state/feedback.js';
import { connected, revealEdits } from '../state/workspace.js';

function goToItem(item) {
  closeDialog();
  revealEdits([{ item }]);
  requestAnimationFrame(() => {
    const row = document.getElementById('setting-' + item.id);
    row.scrollIntoView({ block: 'center' });
    row.querySelector('input, select, .switch').focus({ preventScroll: true });
  });
}

export function ReviewRows({ rows, compare = true, editable = false }) {
  const Label = editable ? 'button' : 'div';
  return (
    <ul class="table">
      {rows.map(({ item, value, problem, before = item.value }) => (
        <li key={item.id}>
          <Label
            class="review-label"
            onClick={editable ? () => goToItem(item) : undefined}
            title={editable ? '定位到此项' : undefined}
          >
            <strong>{item.title}</strong>
            <span>{sourceName(item)}</span>
          </Label>
          {item.issue ? (
            <span>{item.issue} · 跳过</span>
          ) : problem ? (
            <strong class="error-text">{problem}</strong>
          ) : (
            <div class="pair">
              {compare && connected.value && (
                <>
                  <span>{display(item, before)}</span>
                  <ArrowRight size={15} />
                </>
              )}
              <b>{display(item, value)}</b>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}
