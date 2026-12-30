package mods

import (
	"errors"
	"os"
	"path/filepath"
	"strings"
)

// locate accepts the collection, a game instance, or the mod directory itself.
func locate(folder string) (string, []string, error) {
	if folder == "" {
		return "", nil, errors.New("请选择模组目录")
	}
	root, err := filepath.Abs(folder)
	if err != nil {
		return "", nil, err
	}
	if !isModsFolder(root) {
		for _, child := range []string{"模组", "mods", ".minecraft/mods", "minecraft/mods"} {
			path := filepath.Join(root, child)
			info, err := os.Stat(path)
			if errors.Is(err, os.ErrNotExist) {
				continue
			}
			if err != nil {
				return "", nil, err
			}
			if info.IsDir() {
				root = path
				break
			}
		}
	}
	var extra []string
	switch strings.ToLower(filepath.Base(root)) {
	case "模组":
		extra = []string{filepath.Join(filepath.Dir(root), "oou")}
	case "mods":
		pack := filepath.Join(filepath.Dir(root), "config", "OmniOcular")
		extra = []string{pack, pack + ".zip"}
	}
	return root, extra, nil
}

func isModsFolder(path string) bool {
	name := filepath.Base(path)
	return name == "模组" || strings.EqualFold(name, "mods")
}
