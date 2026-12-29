import { CircleHelp, FolderSearch } from 'lucide-preact';
import { sourceName } from '../domain/values.js';
import { show } from '../state/feedback.js';
import { issues } from '../state/workspace.js';
import { Modal, Close } from './Modal.jsx';

export function Issues() {
  return (
    <Modal title="不可用的配置项" icon={FolderSearch} actions={<Close />}>
      <p>
        点击列表查看原因。请确认实例目录和模组版本，启动一次游戏或服务端生成配置后再重新加载。
      </p>
      <ul class="table issues-table">
        {issues.value.map((item) => (
          <li key={item.id}>
            <button onClick={() => show('item', { item })}>
              <span>
                <strong>
                  {sourceName(item)} · {item.title}
                </strong>
                <code>{item.path}</code>
              </span>
              <span>
                {item.issue}
                <CircleHelp size={14} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
