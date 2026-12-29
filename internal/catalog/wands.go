package catalog

var neverResetWand = File{
	Paths: []string{"config/GTNeverReset/item.cfg"},
	Options: []Option{
		{
			ID:      "neverResetWand",
			Section: "wand",
			Mod:     "GT-Never-Reset",
			Hint:    "首次进入时赠送无用之杖及提示",
			Title:   "首次进入赠杖",
			Detail:  "首次进入世界时由 GT-Never-Reset 赠送无用之杖。关闭后同时取消该模组的赠送提示。",
			Group:   "universal_wand",
			Type:    "B",
			Key:     "universalWandGrantOnFirstJoin",
			Default: "true",
			Preset:  "false",
		},
	},
}

var tenkeiWand = File{
	Paths: []string{"config/tenkeitech.cfg"},
	Options: []Option{
		{
			ID:      "tenkeiWand",
			Section: "wand",
			Mod:     "TenkeiTech",
			Hint:    "首次进入时赠送无用之杖及提示",
			Title:   "首次进入赠杖",
			Detail:  "首次进入世界时由 TenkeiTech 赠送无用之杖。若安装了两套模组，需分别关闭这两个开关和对应提示。",
			Group:   "universalwand.tools",
			Type:    "B",
			Key:     "grantOnFirstJoin",
			Default: "true",
			Preset:  "false",
		},
	},
}
