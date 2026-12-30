# GTNH-Configuration Editor · GTNH 配置助手

在 Windows 上编辑 GregTech: New Horizons 的客户端与服务端配置，或查询附加模组和资源包的 GitHub 发布版本。助手读取实例中的实际设置，支持保存多套预设、按权限组调整 ServerUtilities 规则，并在写入前自动备份原文件。

**[下载 Windows x64 应用](https://github.com/ramify-ame/GTNH-Configuration-Editor/releases/latest)** · [全部版本](https://github.com/ramify-ame/GTNH-Configuration-Editor/releases) · [从源码构建](#从源码构建) · [许可协议](LICENSE)

在 Release 页面的 **Assets** 中下载 `.exe`，双击运行即可。需要 [Microsoft Edge WebView2 运行时](https://developer.microsoft.com/microsoft-edge/webview2/)。编辑配置时无需联网。

> 写入配置前请退出游戏或停服。助手是独立的桌面程序，请直接运行，勿放入 `mods` 目录。

## 使用方法

1. 首次安装模组后，先启动一次游戏或服务端生成配置，再退出游戏或停服。
2. 选择「客户端」或「服务端」，点击「选择目录」或把文件夹拖入窗口。单人游戏选择实际运行的 `.minecraft` 或隔离实例，独服选择开服目录。也可直接选择实例下的 `config`、`EZMiner`、`serverutilities`，或直接包含 `.minecraft`、`minecraft` 的启动器实例目录。
3. 「常规模组」和「ServerUtilities」下显示磁盘中的值。未选目录时仅预览参考值。点击选项名查看说明、分组、原值和实际路径。不可用时点击原因标签查看详情。
4. 切页、切换权限组或客户端与服务端都保留当前草稿。点击底部「查看更改」可对比当前端全部修改，点击清单中的名称可跳回对应选项。点击「应用更改」只写入当前目录。另一端需单独应用。若两端指向同一目录，请在写入后从另一端重新加载。
5. 修改后按提示完全重启游戏或服务端。联机时由服主在实际开服目录修改世界规则，助手不进行远程同步。

| 操作 | 快捷键 |
| --- | --- |
| 选择目录 | Ctrl + O |
| 重新加载 | F5 |
| 递增或递减数值 | ↑ / ↓ |
| 恢复正在编辑的值，或关闭详情 | Esc |
| 应用到当前目录 | Ctrl + S |

## 模组更新

1. 打开「模组更新」，选择或拖入 `模组`、`mods`、它们的上级目录或启动器实例。助手会递归读取子目录，同时查找与 `模组` 同级的 `oou`、`材质与光影` 和 `resourcepacks`，或实例下的 `config/OmniOcular`、`config/OmniOcular.zip` 和 `resourcepacks`。也可单独选择资源包目录。此页面单独记住查询目录，切换页面不会清空配置草稿。
2. 点击「一键查询」重新读取本地文件并访问 GitHub。查询会逐项显示结果，可中途停止。可按状态筛选，按项目名、仓库、附件名或发布标签搜索，复制更新清单，或点击右侧箭头打开对应的发布页。请在更新前自行确认整合包版本和前置依赖。
3. 只想查看本地清单时，按 F5 或点击「重新扫描」。Ctrl + O 在本页选择查询目录，Ctrl + S 不会写入配置。助手不安装或替换文件，不向仓库发送本地路径或文件内容。

查询范围以 [GTNH 中文维基的可添加 MOD](https://gtnh.huijiwiki.com/wiki/%E5%8F%AF%E6%B7%BB%E5%8A%A0MOD) 和作者仓库为依据。只查询本地识别到的项目，请尽量保留下载时的文件名。未收录的 JAR、源码包和开发辅助包会在表格下方单独列出。

- 常规项目使用 GitHub 的最新正式发布链接。多版本项目读取近期发布附件，排除草稿及预发布，保留 JourneyMap 的 Unlimited 或 FairPlay 分支。GTNR 和 GTNRLib 共用一次请求，分别读取各自的 JAR 版本。AE2 Thing 固定使用 [GTNotLeisure 维护的 Fork](https://github.com/GTNotLeisure/AE2Things)。
- [Textures Patcher](https://github.com/ModernityGTNH/Textures-Patcher/releases) 从 `Textures_Patcher-版本-release-构建编号.jar` 或旧版 `Textures_Patcher-版本.jar` 读取版本号。[TC Auto Research GTNH](https://github.com/quanquan1014/TCAutoResearchGTNH/releases) 将 `tcautoresearchgtnh-版本.jar` 与正式版标签比较。
- [Modernity-GTNH](https://github.com/ModernityGTNH/Modernity-GTNH/releases) 主包按文件名中的分支和构建编号定位周更日期。`Modernity-29x-构建编号.zip` 与 `Modernity-2.9.x-构建编号.zip` 属于同一分支。保留原名且含 `pack.mcmeta` 的解压目录也可识别。Dark UI 和 Addon 不参与查询。
- [Modernity-GTNH-UI](https://github.com/ModernityGTNH/Modernity-GTNH-UI/releases) 使用独立仓库的周更日期。建议保留 `Modernity-GTNH-UI-年-月-日.zip` 的日期。对于随主包发布的 `Modernity-GTNH-UI.zip`，助手按原始 ZIP 大小推断。若多个版本大小相同、文件经过重新打包或构建编号不在近期记录中，无法确定本地版本时会显示「需确认」，并保留可用的远端版本和发布页。
- [GTNL 开发包](https://github.com/GTNotLeisure/GT-Not-Leisure/releases/tag/dev-build) 按本地分支和构建序号比较。GTNH-Omni 使用本机 Git 读取远端版本标签，需要已登录并有对应仓库的读取权限。未安装 Git 或权限不足只影响这一项。
- [OOU 本体](https://github.com/CCYF78/OmniOcular-Unofficial/releases) 与 [XML 脚本包](https://github.com/CCYF78/GTNH_OmniOcular/releases) 分别查询。脚本包没有内置统一版本号，助手通过原始 `OmniOcular.zip` 大小推断发布版本。只有解压目录时按 XML 最近修改日期推断。重新打包或手动修改可能影响判断，无法唯一匹配时会显示「需确认」。
- 查询并发上限为 4。当前进程内成功的结果保留 5 分钟，失败项可再次查询。GitHub 限流时按提示稍后重试。查看结果不会触发自动下载。

## 多套预设

- 在底部点「保存预设」，输入名称，选择「待应用的更改」「最近一次应用」或「全部已设置项」，再勾选要保留的项目。没有待应用的更改或最近记录时，面板只提供可用的范围。同名覆盖需要确认。
- 在「我的预设」选择方案。面板分别列出差异、相同值和无法套用的项目。套用时按选项和权限组名称匹配，只改相关草稿。仍需点「应用更改」才会写入游戏文件。删除预设不影响游戏文件。
- 预设保存在 `%APPDATA%\GTNH配置助手\presets.json`。客户端、服务端和本机各实例共用，保存的是选项和数值，不包含源实例路径。换电脑时可在关闭助手后复制此文件。
- 常规页的「填入预设」会调整污染、赠杖、连锁挖掘和加速火把，旁边的下拉按钮可查看明细。单独调整电网损耗或一键存放半径时，可点击名称填入建议值。
- 「服主预设」启用自动备份，间隔 30m，保留 24 份，无人在线也备份，保留未认领区块。开启按比例睡眠，设置新世界初始比例为 25%，启用权限组。套用前请查看明细并确认磁盘空间。区块认领、常加载、保护、传送指令和具体权限组额度均保留当前选择。

## 常规模组

路径从实际运行目录算起。Forge 配置按分组、类型和键名定位，分组忽略大小写。缺少或重复的标量会显示原因。下面的预设值只有在用户主动填入时使用。

| 选项 | 文件 | 分组 | 配置键 | 便捷预设 |
| --- | --- | --- | --- | --- |
| 第一人称动画 | `config/GTNeverReset/GTNRLib/gtnrlib.cfg` | `client` | `B:builtInFirstPerson` | 保持原值 |
| 环境污染 | `config/GregTech/Pollution.cfg` | `pollution` | `B:"Activate Pollution"` | false |
| GT-Never-Reset 赠杖 | `config/GTNeverReset/item.cfg` | `universal_wand` | `B:universalWandGrantOnFirstJoin` | false |
| TenkeiTech 赠杖 | `config/tenkeitech.cfg` | `universalwand → tools` | `B:grantOnFirstJoin` | false |
| 每方块额外饥饿消耗 | `EZMiner/EZMiner_Server.cfg` | `general` | `D:addExhaustion` | 0 |
| 探矿间隔（秒） | 同上 | `prospectprobeintervalseconds` | `D:general` | 0.1 |
| 高于时运 III 的加成 | 同上 | `general` | `B:enableUnlimitedOreFortune` | true |
| 时运上限（3 至 255） | 同上 | `general` | `I:maxFortuneLevel` | 255 |
| 最高加速档位（0 至 32） | `config/Torcherino/Torcherino.cfg` | `speed` | `I:maxSpeedLevel` | 16 |
| 绑定机器数（1 至 256） | 同上 | `flashtorcherino` | `I:flashMaxBoundMachines` | 128 |
| 电网下行损耗 | `config/gtswn/gtswn_network.cfg` | `general` | `S:DownlinkLossEU` | 保持原值 |
| 动力仓上行损耗 | 同上 | `general` | `S:SecondaryUplinkLossEU` | 保持原值 |
| 一键存放半径 | `config/bogosorter.cfg` | `general → dropoff` | `I:dropoffRadius` | 保持原值 |

- 第一人称动画仅影响客户端，另支持同目录的 `client.cfg`、`config/GTNeverReset/GTNRLib.cfg` 和无扩展名的 `config/GTNeverReset/GTNRLib`。火把兼容 `config/Torcherino.cfg`。新旧文件并存时优先读取表中路径。
- 额外消耗支持 −1000 至 1000，探矿间隔为 0.1 至 3600 秒。部分 EZMiner 版本会忽略时运上限，掉落由实际模组决定。
- GTSWN 下行损耗是 0 至 10 的系数。填 0.15 时，机器收到 100 EU，电网扣 115 EU。[无线链路动力仓](https://github.com/MIAOKATZE/GT-Simple-Wireless-Network/blob/v2.2.29/src/main/java/com/miaokatze/gtswn/common/machine/WirelessLinkDynamoHatch.java) 的上行损耗范围为 0 至 1，默认 0.1 表示送出 100 EU，电网收到 90 EU。填 0 可取消对应损耗，填 1 时动力仓无法上传。两项独立，兼容同键的 `D` 类型和 `config/gtswn_network.cfg`。动力覆盖板和特殊仓室下行参数保持原值。
- GTNH 2.9.3 把一键存放半径放在 BogoSorter 中，默认 4 格，建议值为 6 格。如果实例确实在 ServerUtilities 中生成了同名分组和键，该项也会出现在专页，两个文件独立写入。

## ServerUtilities

### 主配置

编辑实例根目录下的 `serverutilities/serverutilities.cfg`。不会写入 `serverutilities/client/serverutilities.cfg`。

| 分组 | 配置键 | 用途 |
| --- | --- | --- |
| backups | `B:enable_backups`、`S:backup_timer` | 自动备份和带单位的时间间隔，例如 30m、1h、1d。支持正整数与 s、m、h、d、w |
| backups | `I:backups_to_keep` | 保留份数。若 `retention_policy` 非空则策略优先，`max_folder_size` 也会影响实际份数 |
| backups | `B:need_online_players`、`B:only_backup_claimed_chunks` | 关闭前者可在空服时自动备份，关闭后者可保留未认领区域 |
| world | `B:enable_player_sleeping_percentage`、`I:player_sleeping_percentage` | 启用按比例睡觉和新世界初始比例（0 至 100） |
| world | `B:chunk_claiming`、`B:chunk_loading` | true 开启认领或常加载。常加载需要认领已开启 |
| teams | `B:grief_protection`、`B:interaction_protection` | 分别控制已认领区块内的防破坏和防交互 |
| ranks | `B:enabled` | 启用权限组。GTNH 通常默认关闭，和 `commands` 中的 `B:ranks` 分开 |
| commands | `B:home`、`B:rtp` | 分别控制家园指令和随机传送。实际执行还取决于权限 |

已有世界使用游戏规则。把比例设为 25% 时，服主可执行 `/gamerule playersSleepingPercentage 25`。面板会按当前输入生成可复制的指令。区块认领打开时，原先开启的常加载也会生效。请先评估每队额度和离线运转负载。

### 权限组

编辑 `serverutilities/server/ranks.txt`。从下拉框选择实际组名，例如 `player`、`vip`、`admin` 或自定义组。单人开启作弊时通常使用 `admin`。同名节点按组分别记录，可在一次应用中修改多个组。

| 权限节点 | 作用 |
| --- | --- |
| `serverutilities.chunkloader.max_chunks` | 每人可常加载的区块上限，0 至 30000 |
| `serverutilities.claims.max_chunks` | 每人可认领的区块上限，0 至 30000 |
| `serverutilities.homes.max` | 每人可登记的家园数，0 至 30000 |
| `serverutilities.homes.warmup` | 传送前摇，如 5s，最长 5m |
| `serverutilities.homes.cooldown` | 传送冷却，如 5s 或 1m 30s |
| `serverutilities.homes.cross_dim` | 是否允许跨维度回家 |

家园计时支持 t、s、m、h、d、w，0s 表示取消等待。「未单设」表示使用继承或默认规则。填写缺少的节点会在所选组加入该项，清空数值或选择「未单设」可移除该项。助手只编辑已有的权限组文件和组别，保留玩家归属。

## 备份和还原

每次应用前，把涉及的原文件和变更记录存放在实例的 `.gtnh-config-backups/snapshot-日期-时间` 下。界面显示最近 20 条，不自动删除更早的备份。此功能和 ServerUtilities 的世界存档备份独立。

- 「撤销更改」只清空未应用的修改。「备份记录」可载入当时修改过的选项，再次应用时生成新备份。整文件恢复需退出游戏或停服后手动取回对应原文件，会覆盖该文件后续的其他修改。
- 应用时读取最新文本，只改目标值，保留其他内容、注释、缩进和换行。若目标值已在外部修改，需重新加载。逐文件原子替换失败时会回退已写入的文件，并报告结果。
- 适用 UTF-8 或兼容 ASCII 的文本格式，不处理 UTF-16 或压缩包。

## 从源码构建

在 Windows x64 准备 Go 1.26、Node.js 24、npm 和 PowerShell 7.3 或更高版本。确保 Go 的 bin 目录在 PATH 中，在源码目录执行以下命令。首次构建缺少前端依赖时会自动安装，若需重新安装可用 `./Build.ps1 -InstallDependencies`。

```powershell
go install github.com/tc-hib/go-winres@v0.3.3
./Build.ps1
```

产物位于源码上一级目录。版本号来自 `frontend/package.json`，Windows 文件属性由 `winres/winres.json` 指定。

可选的构建环境变量 `GTNH_MOD_DIRECTORY` 用于指定本机首次打开「模组更新」的目录。设置后该路径会写入应用，公开分发时请留空。未指定时优先使用上次选择的查询目录，其次使用当前实例。

- `app.go`、`main.go` 管理 Wails 窗口、目录选择、退出提醒和接口绑定。`mod_updates.go` 负责查询事件与停止操作。
- `internal/catalog` 按模组定义路径、分组、类型、范围和内置预设。
- `internal/configfile` 分别解析 Forge 和权限组文本，共享按字节位置的替换逻辑。
- `internal/editor` 负责目录解析、配置读取、变更计划和写入。 `internal/backup` 保存原文件及记录，`internal/presets` 存储用户预设。
- `internal/mods` 保存模组、脚本包和资源包与仓库的对应关系，识别本地目录、文件和版本。`internal/github` 负责发布信息与远端标签读取。`internal/updates` 合并请求、选择对应的发布附件并比较版本。
- `frontend/src` 下的 `domain` 处理数据与草稿，`state` 管理交互，`shell`、`settings`、`updates`、`dialogs` 和 `styles` 分别组织窗口、设置、模组更新、弹窗与样式。

## 复用与参考

桌面容器和系统选择框使用 [Wails](https://github.com/wailsapp/wails)，面板使用 [Preact](https://github.com/preactjs/preact)、[Signals](https://github.com/preactjs/signals) 和 [Lucide](https://github.com/lucide-icons/lucide)。文件替换使用 [natefinch/atomic](https://github.com/natefinch/atomic)。资源打包使用 [go-winres](https://github.com/tc-hib/go-winres)、[esbuild](https://github.com/evanw/esbuild) 与 [resvg-js](https://github.com/thx/resvg-js)。应用内「使用说明 → 开源许可」收录所分发依赖的许可文本。

实现参考了 [X_Mito](https://github.com/Mito0721HUB/X_Mito) 的定向配置修改流程、[GTNH Daily Updater](https://github.com/Sersium/gtnh-daily-updater) 的更改保留思路及 [Forge 1.7.10 Configuration](https://github.com/MinecraftForge/MinecraftForge/blob/1.7.10/src/main/java/net/minecraftforge/common/config/Configuration.java) 的配置语法。

配置定义来自 [GTNRLib](https://github.com/ikkkkkkkuuu/GT-Never-Reset/blob/HEAD/gtnrlib/src/main/java/com/xyp/gtnrlib/config/GTNRLibConfig.java)、[GT-Never-Reset](https://github.com/ikkkkkkkuuu/GT-Never-Reset/blob/HEAD/src/main/java/com/xyp/gtneverreset/config/UniversalWandConfig.java)、[TenkeiTech](https://github.com/gitudH5R8/TenkeiTech/blob/HEAD/src/main/java/com/tenkeitech/Config.java)、[GT5-Unofficial](https://github.com/GTNewHorizons/GT5-Unofficial/blob/HEAD/src/main/java/gregtech/common/pollution/PollutionConfig.java)、[EZMiner](https://github.com/czqwq/EZMiner/blob/HEAD/src/main/java/com/czqwq/EZMiner/Config.java)、[Torcherino 中文文档](https://github.com/czqwq/Torcherino-GTNH/blob/master/docs/README.zh-CN.md) 和 [Torcherino 配置源码](https://github.com/czqwq/Torcherino-GTNH/blob/HEAD/src/main/java/com/czqwq/Torcherino/Config.java)。

服务器、收纳和电网配置参考 [GTNH 中文维基 ServerUtilities](https://gtnh.huijiwiki.com/wiki/ServerUtilities)、GTNH 2.9.3 的 [主配置](https://github.com/GTNewHorizons/GT-New-Horizons-Modpack/blob/2.9.3/serverutilities/serverutilities.cfg)、[权限组文件](https://github.com/GTNewHorizons/GT-New-Horizons-Modpack/blob/2.9.3/serverutilities/server/ranks.txt) 和 [BogoSorter](https://github.com/GTNewHorizons/GT-New-Horizons-Modpack/blob/2.9.3/config/bogosorter.cfg)，以及 [ServerUtilities 权限定义](https://github.com/GTNewHorizons/ServerUtilities/blob/master/src/main/java/serverutils/ServerUtilitiesPermissions.java) 和 [GTSWN 配置源码](https://github.com/MIAOKATZE/GT-Simple-Wireless-Network/blob/master/src/main/java/com/miaokatze/gtswn/config/Config.java)。

## 许可协议

本项目的原创代码与资源由 trico（[@ramify-ame](https://github.com/ramify-ame)）按 [MIT + No Capture License（MITNC-1.1）](LICENSE) 授权。第三方组件各自沿用原有许可。
