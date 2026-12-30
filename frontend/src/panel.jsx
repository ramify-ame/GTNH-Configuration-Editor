import { render } from 'preact';
import { Header } from './shell/Header.jsx';
import { InstanceBanner } from './shell/InstanceBanner.jsx';
import { Footer } from './shell/Footer.jsx';
import { GeneralPage } from './settings/GeneralPage.jsx';
import { SettingsNav } from './settings/SettingsNav.jsx';
import { UtilitiesPage } from './settings/utilities/UtilitiesPage.jsx';
import { Dialogs } from './dialogs/Dialogs.jsx';
import { UpdatesPage } from './updates/UpdatesPage.jsx';
import { updatesOpen } from './state/updates.js';
import { startDesktop } from './state/lifecycle.js';
import { busy, session, utilities } from './state/workspace.js';
import { toast } from './state/feedback.js';
import { Check, FolderInput, LoaderCircle } from 'lucide-preact';
import './styles/base.css';
import './styles/shell.css';
import './styles/banner.css';
import './styles/settings.css';
import './styles/controls.css';
import './styles/dialogs.css';
import './styles/pages.css';
import './styles/presets.css';
import './styles/updates.css';
import './styles/versions.css';

function ConfigPage() {
  return (
    <>
      <main class="scroll-area">
        <div class="layout content">
          <InstanceBanner />
          {session.value.items.length > 0 && (
            <>
              <SettingsNav />
              {utilities.value ? <UtilitiesPage /> : <GeneralPage />}
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

function Panel() {
  const working = busy.value;
  return (
    <>
      <div class="surface" inert={working ? true : undefined}>
        <Header />
        {updatesOpen.value ? <UpdatesPage /> : <ConfigPage />}
        <div class="drop-overlay">
          <FolderInput size={36} />
          <strong>{updatesOpen.value ? '松开以读取模组清单' : '松开以载入文件夹'}</strong>
        </div>
      </div>
      {working && (
        <div class="message working" role="status">
          <LoaderCircle class="spin" size={17} />
          {working}中…
        </div>
      )}
      {toast.value && (
        <div class="message toast" role="status">
          <Check size={17} />
          {toast.value}
        </div>
      )}
      <Dialogs />
    </>
  );
}

render(<Panel />, document.getElementById('app'));
startDesktop();
