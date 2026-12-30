import { Flame, Globe, Pickaxe, Power, WandSparkles, Zap } from 'lucide-preact';
import { isServer } from '../state/workspace.js';
import { Group } from './Group.jsx';

export function GeneralPage() {
  return (
    <div class="grid general-page">
      <div class="settings-stack">
        <Group id="world" title="基础设置" icon={Globe}>
          {isServer.value && (
            <p class="server-info">第一人称动画只影响本机画面，请在客户端调整。</p>
          )}
        </Group>
        <Group id="wand" title="开局赠杖" icon={WandSparkles} />
        <Group id="factory" title="无线电网与收纳" icon={Zap} mod="GTSWN · BogoSorter" />
      </div>
      <div class="settings-stack">
        <Group id="miner" title="连锁挖掘" icon={Pickaxe} mod="EZMiner">
          <p class="restart-note">
            <Power size={14} />
            调整时运后，需完全重启{isServer.value ? '服务端' : '游戏'}。
          </p>
        </Group>
        <Group id="torch" title="加速火把" icon={Flame} mod="Torcherino" />
      </div>
    </div>
  );
}
