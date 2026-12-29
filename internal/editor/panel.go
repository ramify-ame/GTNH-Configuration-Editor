// Package editor combines the option catalog with the user's local files.
package editor

import (
	"errors"
	"os"
	"strings"

	"trico/gtnh/internal/catalog"
	"trico/gtnh/internal/configfile"
)

type Panel struct {
	Root         string `json:"root"`
	Items        []Item `json:"items"`
	BackupNotice string `json:"backupNotice,omitempty"`
}

type Item struct {
	catalog.Option
	Path   string `json:"path"`
	Value  string `json:"value"`
	Issue  string `json:"issue"`
	Reason string `json:"reason"`
}

// Load returns a preview without a directory and the actual values otherwise.
func Load(folder string, server bool) (Panel, error) {
	panel := Panel{}
	if folder != "" {
		root, err := Resolve(folder)
		if err != nil {
			return panel, err
		}
		panel.Root = root
	}
	for _, file := range catalog.Files(server) {
		src, readErr := readSource(panel.Root, file)
		for _, opt := range src.options {
			item := Item{Option: opt, Path: src.path, Value: opt.Default}
			if panel.Root != "" {
				item.read(src, readErr, file.Paths)
				if opt.ID == "su.backups.backups_to_keep" && readErr == nil {
					panel.BackupNotice = backupNotice(src.doc)
				}
			}
			panel.Items = append(panel.Items, item)
		}
	}
	return panel, nil
}

func (item *Item) read(src source, readErr error, paths []string) {
	item.Value = ""
	if errors.Is(readErr, os.ErrNotExist) {
		item.Issue = "缺少文件"
		item.Reason = "未找到以下文件。请确认已安装并运行对应模组。\n" + strings.Join(paths, "\n")
		return
	}
	if readErr != nil {
		item.Issue = "读取失败"
		item.Reason = readErr.Error()
		return
	}
	field, err := src.field(item.Option)
	if err != nil {
		item.Issue = "配置项异常"
		item.Reason = err.Error()
		return
	}
	item.Value = field.Value
	if item.Type == "B" {
		if _, err := item.Normalize(field.Value); err != nil {
			item.Issue = "开关值异常"
			item.Reason = "文件中的值应为 true 或 false，实际为「" + field.Value + "」。"
		}
	}
}

func backupNotice(doc configfile.Document) string {
	var notes []string
	if doc.HasListEntries(configfile.Key{Group: "backups", Type: "S", Name: "retention_policy"}) {
		notes = append(notes, "已设置 retention_policy，保留份数不会生效。")
	}
	limit, ok := doc.Lookup(configfile.Key{Group: "backups", Type: "I", Name: "max_folder_size"})
	if ok && limit.Value != "0" {
		notes = append(notes, "容量上限为 "+limit.Value+" GB，实际保留份数可能更少。")
	}
	return strings.Join(notes, "")
}
