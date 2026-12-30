// Package updates compares local GTNH add-ons with the matching GitHub release channel.
package updates

import (
	"context"
	"errors"
	"time"

	"trico/gtnh/internal/github"
	"trico/gtnh/internal/mods"
)

type Report struct {
	Folder  string   `json:"folder"`
	Rows    []Row    `json:"rows"`
	Skipped []string `json:"skipped"`
}

type Row struct {
	mods.File
	Status        string `json:"status"`
	Latest        string `json:"latest,omitempty"`
	LatestVariant string `json:"latestVariant,omitempty"`
	Tag           string `json:"tag,omitempty"`
	OtherTag      string `json:"otherTag,omitempty"`
	Asset         string `json:"asset,omitempty"`
	Note          string `json:"note,omitempty"`
	Checked       string `json:"checked,omitempty"`
}

func Read(folder string) (Report, error) {
	inventory, err := mods.Scan(folder)
	if err != nil {
		return Report{}, err
	}
	report := Report{Folder: inventory.Folder, Rows: make([]Row, len(inventory.Files)), Skipped: inventory.Skipped}
	for i, file := range inventory.Files {
		report.Rows[i] = Row{File: file, Status: "ready"}
	}
	return report, nil
}

func (r *Row) resolve(feed github.Feed, snapshot github.Snapshot, err error) {
	if errors.Is(err, context.Canceled) {
		r.Status = "stopped"
		return
	}
	if err != nil {
		r.Status = "failed"
		r.Note = err.Error()
		return
	}
	r.Checked = snapshot.Checked.Format(time.RFC3339)
	var remote candidate
	if r.ID == "oou-xml" {
		remote = r.scriptRelease(snapshot.Releases)
	} else {
		remote = findRelease(r.File, feed, snapshot.Releases)
	}
	if remote.version == "" {
		r.Status = "review"
		r.Note = "近期发布中没有找到同一分支的可用文件，请查看发布页。"
		return
	}
	r.Latest, r.LatestVariant = remote.version, remote.variant
	r.Tag, r.Asset, r.OtherTag = remote.tag, remote.asset, remote.other
	order, ok := compareVersions(r.Version, r.Latest)
	switch {
	case !ok:
		r.Status = "review"
		if r.Note == "" {
			r.Note = "无法比较这两个版本号，请查看发布页。"
		}
	case order < 0:
		r.Status = "update"
		if r.LatestVariant != r.Variant {
			r.Note = "此发布面向的整合包版本不同，更新前请阅读兼容说明。"
		}
	case order > 0:
		r.Status = "ahead"
	case r.LatestVariant != r.Variant:
		r.Status = "review"
		r.Note = "版本号相同，但面向的整合包版本不同。"
	default:
		r.Status = "current"
	}
}
