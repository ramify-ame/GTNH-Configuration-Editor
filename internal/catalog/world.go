package catalog

var perspective = File{
	Paths: []string{
		"config/GTNeverReset/GTNRLib/gtnrlib.cfg",
		"config/GTNeverReset/GTNRLib/client.cfg",
		"config/GTNeverReset/GTNRLib.cfg",
		"config/GTNeverReset/GTNRLib",
	},
	Options: []Option{
		{
			ID:      "firstPerson",
			Section: "world",
			Mod:     "GTNRLib",
			Title:   "内置第一人称动画",
			Hint:    "GTNRLib · 仅客户端",
			Detail:  "使用 GTNRLib 的手部和物品动画，仅影响本机画面。重新加载资源后生效。",
			Group:   "client",
			Type:    "B",
			Key:     "builtInFirstPerson",
			Default: "true",
		},
	},
}

var pollution = File{
	Paths: []string{"config/GregTech/Pollution.cfg"},
	Options: []Option{
		{
			ID:      "pollution",
			Section: "world",
			Mod:     "GregTech",
			Title:   "环境污染",
			Hint:    "GregTech · 重启生效",
			Detail:  "控制 GregTech 的污染机制。关闭后，机器运行不再产生 GT 污染。",
			Group:   "pollution",
			Type:    "B",
			Key:     "Activate Pollution",
			Default: "true",
			Preset:  "false",
			Restart: true,
		},
	},
}
