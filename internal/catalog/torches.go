package catalog

var torches = File{
	Paths: []string{"config/Torcherino/Torcherino.cfg", "config/Torcherino.cfg"},
	Options: []Option{
		{
			ID:      "speed",
			Section: "torch",
			Mod:     "Torcherino",
			Title:   "最高加速档位",
			Hint:    "速度滑块可选的最高档位",
			Detail:  "调节火把速度滑块的最高档位。具体倍率随火把类型而变，档位越高，服务器负载可能越大。",
			Group:   "speed",
			Type:    "I",
			Key:     "maxSpeedLevel",
			Default: "4",
			Preset:  "16",
			Range:   &Range{Min: 0, Max: 32, Step: 1, Unit: "档"},
		},
		{
			ID:      "machines",
			Section: "torch",
			Mod:     "Torcherino",
			Title:   "绑定机器上限",
			Hint:    "每支绑定火把可连接的机器数",
			Detail:  "设置单支闪烁绑定火把最多能绑定的机器数量。",
			Group:   "flashtorcherino",
			Type:    "I",
			Key:     "flashMaxBoundMachines",
			Default: "64",
			Preset:  "128",
			Range:   &Range{Min: 1, Max: 256, Step: 1, Unit: "台"},
		},
	},
}
