package editor

import (
	"errors"
	"fmt"
	"slices"

	"trico/gtnh/internal/backup"
	"trico/gtnh/internal/catalog"
	"trico/gtnh/internal/configfile"
)

type write struct {
	original backup.Original
	updated  string
}

type plan struct {
	files   []write
	changes []backup.Change
}

// prepare resolves paths through the catalog and reads only files affected by this batch.
func prepare(root string, server bool, changes []backup.Change) (plan, error) {
	pending := make(map[string]backup.Change, len(changes))
	targets := make(map[string]bool)
	for _, change := range changes {
		pending[change.ID] = change
		targets[change.Path] = true
	}
	var p plan
	for _, file := range catalog.Files(server) {
		if !slices.ContainsFunc(file.Paths, func(path string) bool { return targets[path] }) {
			continue
		}
		src, err := readSource(root, file)
		if err != nil {
			return plan{}, fmt.Errorf("无法读取 %s，请重新加载。%w", src.path, err)
		}
		if err := p.addFile(src, pending); err != nil {
			return plan{}, err
		}
	}
	if len(pending) > 0 {
		return plan{}, errors.New("配置项或权限组已变化，请重新加载当前目录")
	}
	if len(p.changes) == 0 {
		return plan{}, errors.New("没有需要写入的修改")
	}
	return p, nil
}

// addFile rebases the selected values on the latest text and leaves unrelated edits intact.
func (p *plan) addFile(src source, pending map[string]backup.Change) error {
	var edits []configfile.Edit
	for _, opt := range src.options {
		change, ok := pending[opt.ID]
		if !ok {
			continue
		}
		delete(pending, opt.ID)
		field, err := src.field(opt)
		if err != nil {
			return fmt.Errorf("%s 中的配置已变化，请重新加载。%w", src.path, err)
		}
		if src.path != change.Path || field.Value != change.Before {
			return fmt.Errorf("%s 中「%s · %s」已在其他地方更改。请重新加载后再应用。", src.path, opt.Group, opt.Title)
		}
		value, err := opt.Normalize(change.After)
		if err != nil {
			return err
		}
		if value == field.Value {
			continue
		}
		change.After = value
		p.changes = append(p.changes, change)
		edits = append(edits, configfile.Edit{Field: field, Value: value})
	}
	if len(edits) > 0 {
		p.files = append(p.files, write{
			original: backup.Original{Path: src.path, Content: src.doc.Text},
			updated:  src.doc.Replace(edits),
		})
	}
	return nil
}
