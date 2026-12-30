package updates

import (
	"testing"

	"trico/gtnh/internal/github"
	"trico/gtnh/internal/mods"
)

func TestCollectionUpdateRules(t *testing.T) {
	fork, ok := mods.Jar("ae2thing-1.4.11.jar")
	if !ok || fork.Repo != "GTNotLeisure/AE2Things" {
		t.Fatal("AE2 Thing 应使用 GTNotLeisure 分支")
	}
	main, _ := mods.Jar("gtneverreset-0.1.73.jar")
	lib, _ := mods.Jar("gtnrlib-0.1.44.jar")
	if sourceFor(main) != sourceFor(lib) || sourceFor(lib).Feed != github.Assets || main.Version == lib.Version {
		t.Fatal("GTNR 和 GTNRLib 应分别取版本并共用发布记录")
	}
	current, _ := mods.Jar("sciencenotleisure-0.2.8-dev.dev-290.1012.1+b0956331-fde37b9871fd.jar")
	next, _ := mods.Jar("sciencenotleisure-0.2.8-dev.dev-290.1038.1+123d8820-fde37b9871fd.jar")
	if sourceFor(current).Feed != github.DevBuild || current.Variant != "dev-290" || next.Variant != current.Variant {
		t.Fatal("GTNL 开发包应沿用 290 分支")
	}
	if order, known := compareVersions(current.Version, next.Version); !known || order >= 0 {
		t.Fatal("GTNL 应按开发构建序号比较")
	}
	local, _ := mods.Jar("thinktech-0.3.8.jar")
	remote, _ := mods.Jar("thinktech-0.3.10.jar")
	if order, known := compareVersions(local.Version, remote.Version); !known || order >= 0 {
		t.Fatal("普通模组应按版本段的数值比较")
	}
}

func TestResearchAndTextureUpdates(t *testing.T) {
	research, ok := mods.Jar("tcautoresearchgtnh-1.2.1.jar")
	if !ok || research.Repo != "quanquan1014/TCAutoResearchGTNH" {
		t.Fatal("神秘研究模组应使用指定仓库")
	}
	row := Row{File: research}
	row.resolve(newResponse(sourceFor(research), github.Snapshot{Releases: []github.Release{{Tag: "v1.2.2"}}}, nil))
	if row.Status != "update" || row.Latest != "1.2.2" || row.Tag != "v1.2.2" {
		t.Fatalf("正式版标签比较异常：%+v", row)
	}

	patcher, ok := mods.Jar("Textures_Patcher-1.0.8-release-93de93f.jar")
	if !ok || patcher.Repo != "ModernityGTNH/Textures-Patcher" {
		t.Fatal("材质修复模组应使用独立仓库")
	}
	row = Row{File: patcher}
	row.resolve(newResponse(sourceFor(patcher), github.Snapshot{Releases: []github.Release{
		{Tag: "1.0.9", Assets: []github.Asset{
			{Name: "Textures_Patcher-1.0.9-release-ae23aea-dev.jar"},
			{Name: "Textures_Patcher-1.0.9-release-ae23aea-source.jar"},
			{Name: "Textures_Patcher-1.0.9-release-ae23aea.jar"},
		}},
	}}, nil))
	if row.Status != "update" || row.Version != "1.0.8" || row.Latest != "1.0.9" || row.Asset != "Textures_Patcher-1.0.9-release-ae23aea.jar" {
		t.Fatalf("应仅比较材质修复模组的运行包：%+v", row)
	}
}

func TestModernityWeeklyUpdates(t *testing.T) {
	main, ok := mods.ResourcePack("Modernity-2.9.x-2d265ed.zip")
	if !ok || main.Repo != "ModernityGTNH/Modernity-GTNH" {
		t.Fatal("主包应支持带点的旧分支名")
	}
	row := Row{File: main}
	textures := newResponse(sourceFor(main), github.Snapshot{Releases: []github.Release{
		{Tag: "weekly-28x-2026-12-28", Assets: []github.Asset{{Name: "Modernity-28x-1b52340.zip"}}},
		{Tag: "weekly-28x-2026-12-25", Assets: []github.Asset{{Name: "Modernity-28x-1b52340.zip"}}},
		{Tag: "weekly-29x-2026-12-25", Assets: []github.Asset{{Name: "Modernity-29x-2d265ed.zip"}}},
		{Tag: "weekly-29x-2026-12-28", Assets: []github.Asset{
			{Name: "Modernity-GTNH-Dark-UI.zip"}, {Name: "Modernity-GTNHAddon-OutlinedOres.zip"},
			{Name: "Modernity-GTNH-UI.zip"}, {Name: "Modernity-29x-65a0d0e.zip"},
		}},
	}}, nil)
	row.resolve(textures)
	if row.Status != "update" || row.Version != "2026-12-25" || row.Latest != "2026-12-28" || row.Asset != "Modernity-29x-65a0d0e.zip" {
		t.Fatalf("主包应按同一分支的周更日期比较：%+v", row)
	}
	olderBranch, _ := mods.ResourcePack("Modernity-28x-1b52340.zip")
	row = Row{File: olderBranch}
	row.resolve(textures)
	if row.Status != "current" || row.Tag != "weekly-28x-2026-12-28" {
		t.Fatalf("同一构建再次发布无需更新：%+v", row)
	}

	ui, ok := mods.ResourcePack("Modernity-GTNH-UI.zip")
	if !ok || ui.Repo != "ModernityGTNH/Modernity-GTNH-UI" {
		t.Fatal("UI 包应单独查询")
	}
	ui.ArchiveSize = 13286994
	row = Row{File: ui}
	uiReleases := newResponse(sourceFor(ui), github.Snapshot{Releases: []github.Release{
		{Tag: "weekly-2026-12-28", Assets: []github.Asset{{Name: "Modernity-GTNH-UI-2026-12-28.zip", Size: 13286994}}},
		{Tag: "weekly-2026-12-24", Assets: []github.Asset{{Name: "Modernity-GTNH-UI-2026-12-24.zip", Size: 13286994}}},
		{Tag: "weekly-2026-11-30", Assets: []github.Asset{{Name: "Modernity-GTNH-UI-2026-11-30.zip", Size: 13238625}}},
	}}, nil)
	row.resolve(uiReleases)
	if row.Status != "review" || row.Version != "" || row.Latest != "2026-12-28" || row.Tag != "weekly-2026-12-28" || row.Note == "" {
		t.Fatalf("同大小的 UI 包应保留远端版本并提示确认：%+v", row)
	}
	ui.ArchiveSize = 13238625
	row = Row{File: ui}
	row.resolve(uiReleases)
	if row.Status != "update" || row.Version != "2026-11-30" || row.Note == "" {
		t.Fatalf("仅有一次匹配时可推断 UI 周更日期：%+v", row)
	}
	dated, _ := mods.ResourcePack("Modernity-GTNH-UI-2026-12-24.zip")
	row = Row{File: dated}
	row.resolve(uiReleases)
	if row.Status != "update" || row.Version != "2026-12-24" || row.Latest != "2026-12-28" {
		t.Fatalf("带日期的 UI 包应直接按日期比较：%+v", row)
	}
}
