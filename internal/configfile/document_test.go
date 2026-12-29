package configfile_test

import (
	"testing"

	"trico/gtnh/internal/configfile"
)

func TestConfigurationEditing(t *testing.T) {
	doc := configfile.ParseForge("\uFEFFbackups {\r\n" +
		"    S:retention_policy <\r\n        1h:all\r\n    >\r\n" +
		"    S:backup_timer=1h  # 保留\r\n}\r\n" +
		"general {\n    dropoff {\n        I:dropoffRadius=4\n    }\n}\n" +
		"other {\n    I:dropoffRadius=4\n}")
	if !doc.HasListEntries(configfile.Key{Group: "backups", Type: "S", Name: "retention_policy"}) {
		t.Fatal("未识别启用的保留策略")
	}
	timer, _ := doc.Lookup(configfile.Key{Group: "backups", Type: "S", Name: "backup_timer"})
	radius, _ := doc.Lookup(configfile.Key{Group: "general.dropoff", Type: "I", Name: "dropoffRadius"})
	actual := doc.Replace([]configfile.Edit{
		{Field: radius, Value: "6"},
		{Field: timer, Value: "30m"},
	})
	expected := "\uFEFFbackups {\r\n" +
		"    S:retention_policy <\r\n        1h:all\r\n    >\r\n" +
		"    S:backup_timer=30m  # 保留\r\n}\r\n" +
		"general {\n    dropoff {\n        I:dropoffRadius=6\n    }\n}\n" +
		"other {\n    I:dropoffRadius=4\n}"
	if actual != expected {
		t.Fatalf("Forge 写入结果 %q", actual)
	}

	const original = "[player]\r\nserverutilities.homes.max: 1\r\n" +
		"[vip extends player]\r\nserverutilities.homes.max: 10"
	ranks := configfile.ParseRanks(original)
	homes := configfile.Key{Group: "vip", Name: "serverutilities.homes.max"}
	cross := configfile.Key{Group: "vip", Name: "serverutilities.homes.cross_dim"}
	before, _ := ranks.Lookup(homes)
	missing, _ := ranks.Lookup(cross)
	updated := ranks.Replace([]configfile.Edit{
		{Field: before, Value: "25"},
		{Field: missing, Value: "false"},
	})
	if updated != "[player]\r\nserverutilities.homes.max: 1\r\n"+
		"[vip extends player]\r\nserverutilities.homes.cross_dim: false\r\nserverutilities.homes.max: 25" {
		t.Fatalf("权限组写入结果 %q", updated)
	}
	ranks = configfile.ParseRanks(updated)
	after, _ := ranks.Lookup(homes)
	explicit, _ := ranks.Lookup(cross)
	restored := ranks.Replace([]configfile.Edit{
		{Field: after, Value: before.Value},
		{Field: explicit, Value: missing.Value},
	})
	if restored != original {
		t.Fatalf("权限组还原结果 %q", restored)
	}
}
