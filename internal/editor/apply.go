package editor

import (
	"errors"
	"fmt"
	"path/filepath"
	"strings"

	"github.com/natefinch/atomic"

	"trico/gtnh/internal/backup"
)

// Apply creates a backup, then atomically replaces each changed file.
func Apply(root string, server bool, changes []backup.Change) (backup.Record, error) {
	if root == "" {
		return backup.Record{}, errors.New("请先选择实例目录")
	}
	p, err := prepare(root, server, changes)
	if err != nil {
		return backup.Record{}, err
	}
	originals := make([]backup.Original, len(p.files))
	for i, file := range p.files {
		originals[i] = file.original
	}
	record, err := backup.Save(root, originals, p.changes)
	if err != nil {
		return backup.Record{}, fmt.Errorf("备份失败，原配置未修改。%w", err)
	}
	for i, file := range p.files {
		path := filepath.Join(root, file.original.Path)
		if err := atomic.WriteFile(path, strings.NewReader(file.updated)); err != nil {
			if rollbackErr := restore(root, originals[:i]); rollbackErr != nil {
				dir := filepath.Join(root, backup.Directory, record.Folder)
				return backup.Record{}, fmt.Errorf("写入 %s 失败，%v。未能完整回退，请查看备份 %s。%w", file.original.Path, err, dir, rollbackErr)
			}
			return backup.Record{}, fmt.Errorf("无法写入 %s，原配置已保留。请检查占用和写入权限。%w", file.original.Path, err)
		}
	}
	return record, nil
}

func restore(root string, originals []backup.Original) error {
	var failed []error
	for _, file := range originals {
		err := atomic.WriteFile(filepath.Join(root, file.Path), strings.NewReader(file.Content))
		if err != nil {
			failed = append(failed, fmt.Errorf("%s，%w", file.Path, err))
		}
	}
	return errors.Join(failed...)
}
