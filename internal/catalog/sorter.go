package catalog

var sorter = File{
	Paths: []string{"config/bogosorter.cfg"},
	Options: []Option{
		{
			ID:         "dropoffRadius",
			Section:    "factory",
			Mod:        "BogoSorter",
			Title:      "一键存放半径",
			Hint:       "扫描附近容器 · 格",
			Detail:     "一键存放时，以玩家为中心扫描可接收物品的容器。默认半径为 4 格，可改为 6 格。半径越大，扫描的容器越多。",
			Group:      "general.dropoff",
			Type:       "I",
			Key:        "dropoffRadius",
			Default:    "4",
			Suggestion: "6",
			Range:      &Range{Min: 0, Max: 2147483647, Step: 1, Unit: "格"},
		},
	},
}
