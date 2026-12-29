package editor

import (
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"
)

// Resolve accepts an instance, its configuration directory, or a launcher wrapper.
func Resolve(folder string) (string, error) {
	root, err := filepath.Abs(folder)
	if err != nil {
		return "", err
	}
	info, err := os.Stat(root)
	if err != nil {
		return "", fmt.Errorf("无法打开目录 %s，%w", root, err)
	}
	if !info.IsDir() {
		return "", errors.New("请选择游戏目录，或把整个文件夹拖入窗口")
	}
	children := []string{"config", "EZMiner", "serverutilities"}
	for _, name := range children {
		if strings.EqualFold(filepath.Base(root), name) {
			root = filepath.Dir(root)
			break
		}
	}
	for _, candidate := range []string{root, filepath.Join(root, ".minecraft"), filepath.Join(root, "minecraft")} {
		for _, child := range children {
			entry, err := os.Stat(filepath.Join(candidate, child))
			if errors.Is(err, os.ErrNotExist) {
				continue
			}
			if err != nil {
				return "", err
			}
			if entry.IsDir() {
				return candidate, nil
			}
		}
	}
	return "", errors.New("找不到 config、EZMiner 或 serverutilities 文件夹。请先运行游戏或服务端生成配置，再选择实际运行目录。使用版本隔离时，请选择 versions 下的具体实例。")
}
