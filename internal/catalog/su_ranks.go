package catalog

var ranks = File{
	Paths:   []string{"serverutilities/server/ranks.txt"},
	Options: RankOptions([]string{"player"}),
	Ranks:   true,
}

var chunkLimit = &Range{Min: 0, Max: 30000, Step: 1, Unit: "区块"}

var permissionOptions = []Option{
	{
		Key:     "serverutilities.chunkloader.max_chunks",
		Title:   "常加载区块上限",
		Hint:    "每名玩家 · 最多 30000 个",
		Detail:  "分配给该权限组每名玩家的常加载额度。还需开启区块认领与常加载。离线加载规则由服务器另行控制。",
		Type:    "I",
		Default: "50",
		Range:   chunkLimit,
	},
	{
		Key:     "serverutilities.claims.max_chunks",
		Title:   "认领区块上限",
		Hint:    "每名玩家 · 最多 30000 个",
		Detail:  "分配给该权限组每名玩家的区块认领额度。拥有绕过限制权限的管理员可能不受此上限约束。",
		Type:    "I",
		Default: "100",
		Range:   chunkLimit,
	},
	{
		Key:     "serverutilities.homes.max",
		Title:   "家园数量上限",
		Hint:    "每名玩家 · 最多 30000 个",
		Detail:  "每名玩家可用 /sethome 登记的家园总数。使用家园指令还需开启 /home。",
		Type:    "I",
		Default: "1",
		Range:   &Range{Min: 0, Max: 30000, Step: 1, Unit: "个"},
	},
	{
		Key:     "serverutilities.homes.warmup",
		Title:   "传送前摇",
		Hint:    "0s 可立即传送 · 最长 5m",
		Detail:  "使用 /home 后到传送前的等待时间，最长 5 分钟。填 0s 取消等待。支持 t、s、m、h、d、w，如 1m 30s。",
		Type:    "S",
		Default: "5s",
		Timer:   "warmup",
	},
	{
		Key:     "serverutilities.homes.cooldown",
		Title:   "传送冷却",
		Hint:    "两次 /home 之间的间隔",
		Detail:  "传送后再次使用 /home 前的冷却时间。填 0s 取消冷却。支持刻、秒、分钟、小时、天和周，可写成 30s 或 1m 30s。",
		Type:    "S",
		Timer:   "cooldown",
		Default: "5s",
	},
	{
		Key:     "serverutilities.homes.cross_dim",
		Title:   "允许跨维度回家",
		Hint:    "控制 /home 能否跨维度传送",
		Detail:  "开启后允许该组玩家跨维度传送至家园。未单独设置时，按父组权限和模组默认规则决定。",
		Type:    "B",
		Default: "false",
	},
}

// RankOptions assigns stable identities to the same permission in different ranks.
func RankOptions(groups []string) []Option {
	options := make([]Option, 0, len(groups)*len(permissionOptions))
	for _, group := range groups {
		for _, opt := range permissionOptions {
			opt.ID = "su.rank." + group + "." + opt.Key
			opt.Section = "su-rank"
			opt.Group = group
			opt.Mod = serverUtilities
			opt.Restart = true
			options = append(options, opt)
		}
	}
	return options
}
