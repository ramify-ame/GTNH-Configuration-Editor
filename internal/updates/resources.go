package updates

import (
	"slices"
	"strings"
	"time"

	"trico/gtnh/internal/github"
	"trico/gtnh/internal/mods"
)

type weeklyPack struct {
	candidate
	build string
	size  int64
}

// weeklyDate reads the build date from the tag, since releases can reuse old commits.
func weeklyDate(tag string) (series, date string, ok bool) {
	date, ok = strings.CutPrefix(tag, "weekly-")
	if !ok {
		return "", "", false
	}
	if len(date) > len(time.DateOnly) {
		series, date, _ = strings.Cut(date, "-")
		series = strings.ReplaceAll(series, ".", "")
	}
	_, err := time.Parse(time.DateOnly, date)
	return series, date, err == nil
}

// weeklyPacks collects the requested repository's own archives once, newest build date first.
func weeklyPacks(repo string, releases []github.Release) []weeklyPack {
	packs := make([]weeklyPack, 0, len(releases))
	for _, release := range releases {
		if release.Draft || release.Prerelease {
			continue
		}
		series, date, ok := weeklyDate(release.Tag)
		if !ok {
			continue
		}
		for _, asset := range release.Assets {
			pack, ok := mods.ResourcePack(asset.Name)
			if !ok || pack.Repo != repo || strings.ReplaceAll(pack.Variant, ".", "") != series {
				continue
			}
			if pack.Variant == "" && pack.Version != "" && pack.Version != date {
				continue
			}
			item := candidate{tag: release.Tag, version: date, variant: pack.Variant, asset: asset.Name}
			packs = append(packs, weeklyPack{item, pack.Version, asset.Size})
		}
	}
	slices.SortStableFunc(packs, func(a, b weeklyPack) int {
		return strings.Compare(b.version, a.version)
	})
	return packs
}

// packRelease maps a build number to its most recent appearance on the same GTNH branch.
func (r *Row) packRelease(packs []weeklyPack) candidate {
	byBuild := r.Variant != ""
	if r.Version == "" {
		r.matchPackSize(packs)
	}
	var latest candidate
	for _, pack := range packs {
		if r.Variant != "" && r.Variant != pack.variant {
			continue
		}
		if latest.version == "" {
			latest = pack.candidate
		}
		if !byBuild {
			return latest
		}
		if pack.build == r.Version {
			r.Version = pack.version
			return latest
		}
	}
	if byBuild {
		r.Note = "近期同分支的周更记录中没有找到本地构建编号，请查看发布页。"
	}
	return latest
}

func (r *Row) matchPackSize(packs []weeklyPack) {
	var match candidate
	for _, pack := range packs {
		if r.ArchiveSize == 0 || pack.size != r.ArchiveSize {
			continue
		}
		if match.version != "" {
			r.Note = "ZIP 大小同时匹配 " + match.version + "、" + pack.version + " 等多个周更版本，请对照发布页确认。"
			return
		}
		match = pack.candidate
	}
	if match.version == "" {
		r.Note = "资源包名称没有版本，无法匹配周更记录。建议保留原始带版本的 ZIP 文件名。"
		return
	}
	r.Version, r.Variant = match.version, match.variant
	r.Note = "按原始 ZIP 包大小推断周更日期。"
}
