// Package backup stores original files and the list of edited values for each application.
package backup

import (
	"encoding/json"
	"fmt"
	"os"
	"path/filepath"
	"time"
)

const Directory = ".gtnh-config-backups"
const manifest = "changes.json"

type Change struct {
	ID     string `json:"id"`
	Path   string `json:"path"`
	Before string `json:"before"`
	After  string `json:"after"`
}

type Record struct {
	Folder  string   `json:"folder"`
	Time    string   `json:"time"`
	Changes []Change `json:"changes"`
}

type Original struct {
	Path    string
	Content string
}

// Save finishes the whole backup before any game file is replaced.
func Save(root string, originals []Original, changes []Change) (Record, error) {
	now := time.Now()
	record := Record{
		Folder:  "snapshot-" + now.Format("20060102-150405.000000000"),
		Time:    now.Format("2006-01-02 15:04:05"),
		Changes: changes,
	}
	dir := filepath.Join(root, Directory, record.Folder)
	for _, file := range originals {
		path := filepath.Join(dir, file.Path)
		if err := os.MkdirAll(filepath.Dir(path), 0755); err != nil {
			return Record{}, err
		}
		if err := os.WriteFile(path, []byte(file.Content), 0644); err != nil {
			return Record{}, err
		}
	}
	data, err := json.MarshalIndent(record, "", "  ")
	if err != nil {
		return Record{}, err
	}
	if err := os.WriteFile(filepath.Join(dir, manifest), data, 0644); err != nil {
		return Record{}, fmt.Errorf("无法记录备份的修改项，%w", err)
	}
	return record, nil
}
