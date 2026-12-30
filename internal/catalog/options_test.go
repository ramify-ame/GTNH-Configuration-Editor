package catalog_test

import (
	"slices"
	"testing"

	"trico/gtnh/internal/catalog"
)

func TestCatalogForBothInstallations(t *testing.T) {
	var client, server, preset []string
	options := make(map[string]catalog.Option)
	for _, file := range catalog.Files(false) {
		for _, opt := range file.Options {
			client = append(client, opt.ID)
			options[opt.ID] = opt
			if _, err := opt.Normalize(opt.Default); err != nil {
				t.Fatal(err)
			}
			if opt.Preset == "" {
				continue
			}
			value, err := opt.Normalize(opt.Preset)
			if err != nil {
				t.Fatal(err)
			}
			preset = append(preset, opt.Group+"."+opt.Key+"="+value)
		}
	}
	for _, file := range catalog.Files(true) {
		for _, opt := range file.Options {
			server = append(server, opt.ID)
		}
	}
	if len(options) != len(client) || client[0] != "firstPerson" || !slices.Equal(client[1:], server) {
		t.Fatalf("客户端 %v，服务端 %v", client, server)
	}
	expected := []string{
		"pollution.Activate Pollution=false",
		"universal_wand.universalWandGrantOnFirstJoin=false",
		"universalwand.tools.grantOnFirstJoin=false",
		"general.addExhaustion=0",
		"prospectprobeintervalseconds.general=0.1",
		"general.enableUnlimitedOreFortune=true",
		"general.maxFortuneLevel=255",
		"speed.maxSpeedLevel=16",
		"flashtorcherino.flashMaxBoundMachines=128",
		"backups.enable_backups=true",
		"backups.backup_timer=30m",
		"backups.backups_to_keep=24",
		"backups.need_online_players=false",
		"backups.only_backup_claimed_chunks=false",
		"world.enable_player_sleeping_percentage=true",
		"world.player_sleeping_percentage=25",
		"ranks.enabled=true",
	}
	if !slices.Equal(preset, expected) {
		t.Fatalf("预设值 %v", preset)
	}
	if value, err := options["downlinkLoss"].Normalize("0.125"); err != nil || value != "0.125" {
		t.Fatalf("下行损耗 %q，%v", value, err)
	}
	dynamo := options["dynamoLoss"]
	if dynamo.Key != "SecondaryUplinkLossEU" || dynamo.Group != "general" || dynamo.Default != "0.1" {
		t.Fatalf("动力仓损耗定义不符 %v", dynamo)
	}
	if value, err := dynamo.Normalize("0"); err != nil || value != "0" {
		t.Fatalf("动力仓无损上行 %q，%v", value, err)
	}
	if _, err := dynamo.Normalize("1.01"); err == nil {
		t.Fatal("动力仓损耗不应超过 100%")
	}
	for _, opt := range catalog.RankOptions([]string{"player", "admin"}) {
		if opt.Type == "I" {
			if _, err := opt.Normalize("30000"); err != nil {
				t.Fatal(err)
			}
			if _, err := opt.Normalize("30001"); err == nil {
				t.Fatalf("%s 未限制权限组额度", opt.Key)
			}
		}
	}
}
