import { CircleAlert, TriangleAlert } from 'lucide-preact';
import { closeDialog, dialog } from '../state/feedback.js';
import { Modal, Close } from './Modal.jsx';
import { Changes, Preset } from './Review.jsx';
import { Backups } from './Backups.jsx';
import { Detail } from './Details.jsx';
import { Issues } from './Issues.jsx';
import { PresetLibrary } from './presets/PresetLibrary.jsx';
import { SavePreset } from './presets/SavePreset.jsx';
import { Help, Licenses } from './Help.jsx';

function Confirm({ title, message, accept, action }) {
  const proceed = () => {
    closeDialog();
    action();
  };
  return (
    <Modal
      title={title}
      icon={TriangleAlert}
      actions={
        <>
          <Close>取消</Close>
          <button class="primary" onClick={proceed}>
            {accept}
          </button>
        </>
      }
    >
      <p>{message}</p>
    </Modal>
  );
}

function ErrorMessage({ title, message }) {
  return (
    <Modal title={title} icon={CircleAlert} actions={<Close>知道了</Close>}>
      <p class="preserve">{message}</p>
    </Modal>
  );
}

const components = {
  confirm: Confirm,
  error: ErrorMessage,
  changes: Changes,
  preset: Preset,
  library: PresetLibrary,
  save: SavePreset,
  item: Detail,
  issues: Issues,
  backups: Backups,
  help: Help,
  licenses: Licenses,
};

export function Dialogs() {
  const state = dialog.value;
  if (!state) return null;
  const Content = components[state.kind];
  return <Content key={state.kind} {...state} />;
}
