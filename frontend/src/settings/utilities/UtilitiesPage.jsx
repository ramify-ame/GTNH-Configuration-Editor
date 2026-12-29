import { Archive, Boxes, Command, Moon, Shield } from 'lucide-preact';
import { current } from '../../domain/drafts.js';
import { session } from '../../state/workspace.js';
import { Group } from '../Group.jsx';
import { RankSettings } from './RankSettings.jsx';
import { BackupNotes, ChunkNotes, SleepRule } from './WorldNotes.jsx';

function setting(key) {
  const item = session.value.byId.get('su.' + key);
  return item.issue ? '' : current(session.value, item).trim().toLowerCase();
}

export function UtilitiesPage() {
  return (
    <div class="grid utilities-page">
      <div class="settings-stack">
        <Group id="su-backup" title="世界备份" icon={Archive} mod="backups">
          <BackupNotes
            enabled={setting('backups.enable_backups')}
            onlyClaimed={setting('backups.only_backup_claimed_chunks')}
            interval={setting('backups.backup_timer')}
          />
        </Group>
        <Group id="su-commands" title="权限与传送" icon={Command} mod="ranks · commands" />
        <Group id="su-sleep" title="睡眠跳夜" icon={Moon} mod="world">
          <SleepRule value={setting('world.player_sleeping_percentage')} />
        </Group>
        <Group id="su-dropoff" title="一键存放" icon={Boxes} mod="general · dropoff" />
      </div>
      <div class="settings-stack">
        <Group id="su-chunks" title="区块认领与保护" icon={Shield} mod="world · teams">
          <ChunkNotes
            claiming={setting('world.chunk_claiming')}
            loading={setting('world.chunk_loading')}
          />
        </Group>
        <RankSettings enabled={setting('ranks.enabled')} home={setting('commands.home')} />
      </div>
    </div>
  );
}
