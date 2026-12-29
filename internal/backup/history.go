package backup

import (
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

// Recent reads the newest manifests without opening any of the original configurations.
func Recent(root string) ([]Record, error) {
	dir := filepath.Join(root, Directory)
	entries, err := os.ReadDir(dir)
	records := make([]Record, 0)
	if errors.Is(err, os.ErrNotExist) {
		return records, nil
	}
	if err != nil {
		return nil, err
	}
	for i := len(entries) - 1; i >= 0 && len(records) < 20; i-- {
		entry := entries[i]
		if !entry.IsDir() || !strings.HasPrefix(entry.Name(), "snapshot-") {
			continue
		}
		data, err := os.ReadFile(filepath.Join(dir, entry.Name(), manifest))
		if errors.Is(err, os.ErrNotExist) {
			continue
		}
		if err != nil {
			return nil, err
		}
		var record Record
		if err := json.Unmarshal(data, &record); err != nil {
			return nil, fmt.Errorf("无法读取 %s 的备份记录，%w", entry.Name(), err)
		}
		records = append(records, record)
	}
	return records, nil
}
