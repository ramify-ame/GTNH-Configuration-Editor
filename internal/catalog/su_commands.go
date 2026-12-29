package catalog

var commandOptions = []Option{
	{
		Section: "su-commands",
		Title:   "启用权限组",
		Hint:    "开启后 ranks.txt 的配额和权限生效",
		Detail:  "GTNH 通常将 ranks 分组的 enabled 设为 false。开启后权限组规则生效。commands 分组中的 ranks 仅控制 /ranks 指令。",
		Group:   "ranks",
		Type:    "B",
		Key:     "enabled",
		Default: "false",
		Preset:  "true",
	},
	{
		Section: "su-commands",
		Title:   "家园传送 /home",
		Hint:    "启用 /home、/sethome 和 /delhome",
		Detail:  "允许使用家园相关指令。每名玩家可以登记的家园数量、等待时间及跨维度权限由其权限组决定。",
		Group:   "commands",
		Type:    "B",
		Key:     "home",
		Default: "false",
	},
	{
		Section: "su-commands",
		Title:   "随机传送 /rtp",
		Hint:    "允许使用随机传送指令",
		Detail:  "启用 ServerUtilities 的 /rtp 指令。玩家能否实际执行还取决于服务器配置的命令权限。",
		Group:   "commands",
		Type:    "B",
		Key:     "rtp",
		Default: "false",
	},
}
