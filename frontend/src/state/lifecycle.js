import { effect } from '@preact/signals';
import { applyChanges } from './actions.js';
import { app, runtime } from './desktop.js';
import { chooseDirectory, dropDirectory, openDirectory, switchMode } from './directories.js';
import { confirmAction, dialog, report } from './feedback.js';
import { busy, connected, hasDrafts, session } from './workspace.js';

function shortcuts(event) {
  if (busy.value || dialog.value) return;
  if (event.key === 'F5') {
    event.preventDefault();
    if (connected.value) openDirectory(session.value.root);
  }
  if (!event.ctrlKey || event.altKey) return;
  switch (event.key.toLowerCase()) {
    case 's':
      event.preventDefault();
      applyChanges();
      break;
    case 'o':
      event.preventDefault();
      chooseDirectory();
      break;
  }
}

function confirmExit() {
  if (busy.value) return;
  confirmAction(
    '放弃未应用的更改并退出？',
    '客户端或服务端还有未应用的修改。退出后，这些修改不会写入文件。',
    '放弃并退出',
    () => {
      app.SetPending(false).then(
        () => runtime.Quit(),
        (error) => report('退出失败', error),
      );
    },
  );
}

export function startDesktop() {
  runtime.EventsOn('confirm-exit', confirmExit);
  runtime.OnFileDrop((_x, _y, paths) => {
    if (!busy.value && !dialog.value) dropDirectory(paths);
  }, true);
  window.addEventListener('keydown', shortcuts);
  effect(() => {
    app.SetPending(hasDrafts.value).catch((error) => report('无法更新退出提醒', error));
  });
  switchMode('client');
}
