package updates

import (
	"strings"
	"time"

	"trico/gtnh/internal/github"
)

// scriptRelease infers a version only when a single published package matches the local metadata.
func (r *Row) scriptRelease(releases []github.Release) candidate {
	var latest candidate
	var matches []string
	for _, release := range releases {
		if release.Draft || release.Prerelease {
			continue
		}
		for _, asset := range release.Assets {
			if !strings.EqualFold(asset.Name, "OmniOcular.zip") {
				continue
			}
			version := strings.TrimPrefix(release.Tag, "v")
			if latest.version == "" {
				latest = candidate{tag: release.Tag, version: version, asset: asset.Name}
			}
			if r.ArchiveSize > 0 {
				if asset.Size == r.ArchiveSize {
					matches = append(matches, version)
				}
			} else if release.Published.Local().Format(time.DateOnly) == r.ScriptDate {
				matches = append(matches, version)
			}
		}
	}
	if len(matches) == 1 {
		r.Version = matches[0]
		r.Note = "按原始 ZIP 包大小推断"
		if r.ArchiveSize == 0 {
			r.Note = "按 XML 最近修改日推断"
		}
	} else {
		r.Note = "脚本没有版本号，无法唯一匹配发布记录。可保留原始 OmniOcular.zip 辅助识别。"
	}
	return latest
}
