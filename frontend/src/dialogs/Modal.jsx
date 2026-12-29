import { useLayoutEffect, useRef } from 'preact/hooks';
import { X } from 'lucide-preact';
import { closeDialog } from '../state/feedback.js';

export function Modal({ title, icon: Icon, children, actions, wide = false }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const element = ref.current;
    element.showModal();
    return () => element.close();
  }, []);
  return (
    <dialog
      ref={ref}
      class={'modal' + (wide ? ' wide' : '')}
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        closeDialog();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) closeDialog();
      }}
    >
      <article class="modal-frame">
        <header>
          <h2 id="dialog-title">
            <Icon size={19} />
            {title}
          </h2>
          <button class="small-icon" aria-label="关闭" onClick={closeDialog}>
            <X size={18} />
          </button>
        </header>
        <div class="modal-body">{children}</div>
        {actions && <footer>{actions}</footer>}
      </article>
    </dialog>
  );
}

export function Close({ children = '关闭' }) {
  return (
    <button class="secondary" onClick={closeDialog}>
      {children}
    </button>
  );
}
