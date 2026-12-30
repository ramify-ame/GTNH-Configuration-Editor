package mods

import (
	"errors"
	"os"
	"path/filepath"
	"strings"
)

// locate accepts the collection, a game instance, or an individual add-on folder.
func locate(folder string) (string, []string, error) {
	if folder == "" {
		return "", nil, errors.New("请选择模组、资源包或游戏实例目录")
	}
	root, err := filepath.Abs(folder)
	if err != nil {
		return "", nil, err
	}
	if !isAddonFolder(root) {
		for _, child := range []string{"模组", "mods", ".minecraft/mods", "minecraft/mods", "资源/模组"} {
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
	parent := filepath.Dir(root)
	switch strings.ToLower(filepath.Base(root)) {
	case "模组":
		extra = []string{
			filepath.Join(parent, "oou"),
			filepath.Join(parent, "材质与光影"),
			filepath.Join(parent, "resourcepacks"),
		}
	case "mods":
		pack := filepath.Join(parent, "config", "OmniOcular")
		extra = []string{pack, pack + ".zip", filepath.Join(parent, "resourcepacks")}
	}
	return root, extra, nil
}

func isAddonFolder(path string) bool {
	switch strings.ToLower(filepath.Base(path)) {
	case "模组", "mods", "材质与光影", "resourcepacks":
		return true
	}
	return false
}
