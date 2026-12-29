import { createSession } from '../domain/drafts.js';
import { isUtility } from '../domain/values.js';
import { app, request } from './desktop.js';
import { confirmAction, notify, show } from './feedback.js';
import {
  available,
  busy,
  isServer,
  mode,
  pending,
  profiles,
  replaceSession,
  session,
  sideName,
  utilities,
} from './workspace.js';

function memoryKey() {
  return 'gtnh.root.' + mode.value;
}

function load(folder) {
  request(
    '读取配置',
    () => app.Load(folder, isServer.value),
    (panel) => {
      replaceSession(createSession(panel));
      if (!panel.root) {
        localStorage.removeItem(memoryKey());
        return;
      }
      localStorage.setItem(memoryKey(), panel.root);
      if (available.value === 0) {
        show('issues');
      } else {
        if (!panel.items.some((item) => !item.issue && isUtility(item) === utilities.value)) {
          utilities.value = !utilities.value;
        }
        notify('已从' + sideName.value + '读取 ' + available.value + ' 项配置');
      }
    },
  );
}

export function switchMode(next) {
  if (busy.value) return;
  mode.value = next;
  if (profiles[next].state.value.items.length) return;
  request(
    '载入面板',
    () => app.Load('', isServer.value),
    (panel) => {
      replaceSession(createSession(panel));
      const previous = localStorage.getItem(memoryKey());
      if (previous) {
        localStorage.removeItem(memoryKey());
        load(previous);
      }
    },
  );
}

export function openDirectory(folder) {
  if (pending.value.length === 0) {
    load(folder);
    return;
  }
  const action = folder === session.value.root ? '重新加载' : folder ? '切换目录' : '移除目录';
  confirmAction(
    action + '？',
    '当前' +
      sideName.value +
      '有 ' +
      pending.value.length +
      ' 项未应用的更改。' +
      action +
      '会放弃这些更改。',
    action,
    () => load(folder),
  );
}

export function chooseDirectory() {
  request(
    '选择目录',
    () => app.ChooseDirectory(isServer.value),
    (folder) => {
      if (folder) openDirectory(folder);
    },
  );
}

export function dropDirectory(paths) {
  if (paths.length !== 1) {
    show('error', {
      title: '一次选择一个目录',
      message: '请拖入一个客户端实例或服务端根目录。',
    });
    return;
  }
  openDirectory(paths[0]);
}
