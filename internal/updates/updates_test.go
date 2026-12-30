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
