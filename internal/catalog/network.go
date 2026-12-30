package catalog

var network = File{
	Paths: []string{"config/gtswn/gtswn_network.cfg", "config/gtswn_network.cfg"},
	Options: []Option{
		{
			ID:            "downlinkLoss",
			Section:       "factory",
			Mod:           "GTSWN",
			Title:         "电网下行损耗",
			Hint:          "GTSWN · 0 为无损耗",
			Detail:        "填损耗系数，0.15 表示额外消耗 15%。机器收到 100 EU 时，电网扣除 115 EU。设为 0 即无损耗。此项只影响从无线电网取电的能源覆盖板。",
			Group:         "general",
			Type:          "S",
			AlternateType: "D",
			Key:           "DownlinkLossEU",
			Default:       "0.15",
			Suggestion:    "0",
			Range:         &Range{Min: 0, Max: 10, Step: 0.01, Unit: "系数"},
			Restart:       true,
		},
		{
			ID:            "dynamoLoss",
			Section:       "factory",
			Mod:           "GTSWN",
			Title:         "动力仓上行损耗",
			Hint:          "无线链路动力仓 · 默认损耗 10%",
			Detail:        "无线链路动力仓向电网送电时使用的特殊仓室上行损耗系数。默认 0.1 表示损耗 10%，送出 100 EU 时电网收到 90 EU。填 0 可取消损耗，填 1 将无法上传。此设置不改变动力覆盖板或下行取电的损耗。",
			Group:         "general",
			Type:          "S",
			AlternateType: "D",
			Key:           "SecondaryUplinkLossEU",
			Default:       "0.1",
			Suggestion:    "0",
			Range:         &Range{Min: 0, Max: 1, Step: 0.01, Unit: "系数"},
			Restart:       true,
		},
	},
}
