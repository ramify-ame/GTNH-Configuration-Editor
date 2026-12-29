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
	},
}
