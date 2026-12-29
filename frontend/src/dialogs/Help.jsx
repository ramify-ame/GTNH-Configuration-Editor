import { BookOpen, FileText } from 'lucide-preact';
import core from '../../assets/core.svg';
import { show } from '../state/feedback.js';
import { Modal, Close } from './Modal.jsx';

export function Help() {
  return (
    <Modal
      title="使用说明"
      icon={BookOpen}
      actions={
        <>
          <button class="quiet" onClick={() => show('licenses')}>
            开源许可
          </button>
          <Close />
        </>
      }
    >
      <div class="about">
        <img width="42" height="42" src={core} alt="" />
        <div>
          <h3>GTNH 配置助手</h3>
          <span>
            v{APP_VERSION} · 作者 {APP_AUTHOR}
          </span>
        </div>
      </div>
      <h3>选择要修改的实例</h3>
      <p>
        先退出游戏或停服。选择客户端的
        .minecraft、版本隔离目录，或服务端根目录，也可以直接拖入文件夹。两端独立记住路径，应用只写入当前目录。
      </p>
      <h3>调整选项</h3>
      <p>
        点击名称查看文件、分组和配置键。用方向键微调数值。切换常规模组和 ServerUtilities
        页面会保留草稿，点击底部「查看更改」可核对两页的全部修改。
      </p>
      <h3>保存多套预设</h3>
      <p>
        点击「保存预设」，给当前改动命名。也可选最近一次应用的内容，或从全部已设置项中勾选。打开「我的预设」查看差异并套用，最后点击「应用更改」。预设在本机各实例之间共享。
      </p>
      <h3>权限组与区块</h3>
      <p>
        打开「启用权限组」后，选择实际使用的组修改额度和家园权限。空白项沿用继承或默认值。使用
        /home 还需启用家园传送。常加载和区块保护依赖区块认领，开放前请评估离线负载。
      </p>
      <h3>保存与还原</h3>
      <p>
        应用前自动备份配置文件。打开「备份记录」可把旧值载入面板，再次应用即可恢复。ServerUtilities
        的自动备份单独管理世界存档。修改后请按提示重启游戏或服务端。
      </p>
      <p class="note">
        单人游戏请编辑客户端目录。联机时请在实际服务端目录修改挖掘、赠杖等规则，本工具不会远程同步。
      </p>
      <div class="shortcuts">
        <span>
          <kbd>Ctrl + O</kbd> 选择目录
        </span>
        <span>
          <kbd>F5</kbd> 重新加载
        </span>
        <span>
          <kbd>Ctrl + S</kbd> 应用更改
        </span>
      </div>
    </Modal>
  );
}

export function Licenses() {
  return (
    <Modal
      wide
      title="开源许可"
      icon={FileText}
      actions={
        <button class="secondary" onClick={() => show('help')}>
          返回使用说明
        </button>
      }
    >
      <pre>{OPEN_SOURCE_NOTICES}</pre>
    </Modal>
  );
}
