import { session } from '../state/workspace.js';
import { SettingRow } from './SettingRow.jsx';

export function Group({ id, title, icon: Icon, mod, action, rows, children }) {
  const items = rows ?? session.value.sections.get(id);
  if (!items?.length) return null;
  return (
    <section class={'group ' + id} aria-labelledby={'title-' + id}>
      <div class="group-heading">
        <span class="group-icon">
          <Icon size={17} />
        </span>
        <h3 id={'title-' + id}>{title}</h3>
        {mod && <span class="mod-name">{mod}</span>}
        {action}
      </div>
      {items.map((item) => (
        <SettingRow key={item.id} item={item} />
      ))}
      {children}
    </section>
  );
}
