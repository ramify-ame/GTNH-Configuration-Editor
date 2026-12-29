import { busy } from './workspace.js';
import { report } from './feedback.js';

export const app = window.go.main.App;
export const presetStore = window.go.presets.Store;
export const runtime = window.runtime;

export function request(label, start, success) {
  if (busy.value) return;
  busy.value = label;
  start().then(
    (result) => {
      busy.value = '';
      success(result);
    },
    (error) => {
      busy.value = '';
      report(label + '失败', error);
    },
  );
}
