import { FileSliders, Power } from 'lucide-preact';
import { current } from '../domain/drafts.js';
import { absolutePath, display, isRank, literal } from '../domain/values.js';
import { edit, connected, session, isServer } from '../state/workspace.js';
import { closeDialog } from '../state/feedback.js';
import { CopyButton } from '../shell/CopyButton.jsx';
import { Modal, Close } from './Modal.jsx';

export function Detail({ item }) {
  const root = session.value.root;
  const path = absolutePath(root, item.path);
  const value = current(session.value, item);
  const suggested = item.suggestion ?? item.preset;
  const fill = () => {
    edit({ [item.id]: suggested });
    closeDialog();
  };
  const title = item.section === 'wand' ? item.mod + ' · ' + item.title : item.title;
  return (
    <Modal
      title={title}
      icon={FileSliders}
      actions={
        <>
          {root && !item.issue && suggested && (
            <button class="secondary" onClick={fill}>
              填入建议值 {display(item, suggested)}
            </button>
          )}
          <Close />
        </>
      }
    >
      <p>{item.detail}</p>
      <div class="file-panel">
        <div class="label-line">
          <strong>{item.mod}</strong>
          <CopyButton text={path} />
        </div>
        <code>{path}</code>
        <dl>
          <dt>{isRank(item) ? '权限组' : '分组'}</dt>
          <dd>
            <code>
              {isRank(item) ? '[' + item.group + ']' : item.group.replaceAll('.', ' → ')}
            </code>
          </dd>
          <dt>配置键</dt>
          <dd>
            <code>{item.key}</code>
          </dd>
          {!item.issue && (
            <>
              <dt>{connected.value ? '文件原值' : '默认值'}</dt>
              <dd>
                <code>{literal(item, item.value)}</code>
              </dd>
              {value !== item.value && (
                <>
                  <dt>编辑为</dt>
                  <dd>
                    <code>{literal(item, value)}</code>
                  </dd>
                </>
              )}
            </>
          )}
          {item.range && (
            <>
              <dt>取值范围</dt>
              <dd>
                {item.range.min} 至 {item.range.max} · {item.type === 'I' ? '整数' : '可填小数'}
              </dd>
            </>
          )}
        </dl>
      </div>
      {item.issue && <p class="note preserve">{item.reason}</p>}
      {item.restart && (
        <p class="note">
          <Power size={15} />
          修改后，请完全重启{isServer.value ? '服务端' : '游戏'}。
        </p>
      )}
    </Modal>
  );
}
