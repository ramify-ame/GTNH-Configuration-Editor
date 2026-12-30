package mods

import (
	"cmp"
	"errors"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"time"
)

type Inventory struct {
	Folder  string   `json:"folder"`
	Files   []File   `json:"files"`
	Skipped []string `json:"skipped"`
}

type scanner struct {
	Inventory
	pack File
}

// Scan reads names and metadata in a single pass, without opening any archives.
func Scan(folder string) (Inventory, error) {
	root, extra, err := locate(folder)
	if err != nil {
		return Inventory{}, err
	}
	s := scanner{
		Inventory: Inventory{Folder: root, Files: []File{}, Skipped: []string{}},
		pack:      File{Project: scripts},
	}
	if err := filepath.WalkDir(root, s.visit); err != nil {
		return Inventory{}, fmt.Errorf("无法读取查询目录，%w", err)
	}
	for _, additional := range extra {
		if err := filepath.WalkDir(additional, func(path string, entry fs.DirEntry, err error) error {
			if path == additional && errors.Is(err, os.ErrNotExist) {
				return nil
			}
			return s.visit(path, entry, err)
		}); err != nil {
			return Inventory{}, fmt.Errorf("无法读取 %s，%w", additional, err)
		}
	}
	if s.pack.Path != "" {
		s.Files = append(s.Files, s.pack)
	}
	slices.SortStableFunc(s.Files, func(a, b File) int {
		return cmp.Compare(strings.ToLower(a.Name), strings.ToLower(b.Name))
	})
	return s.Inventory, nil
}

func (s *scanner) visit(path string, entry fs.DirEntry, err error) error {
	if err != nil {
		return err
	}
	if entry.IsDir() {
		return nil
	}
	if path == s.Folder {
		return errors.New("请拖入文件夹，不能单独选择文件")
	}
	name := strings.ToLower(entry.Name())
	switch {
	case strings.HasSuffix(name, ".jar"):
		if file, ok := Jar(path); ok {
			s.Files = append(s.Files, file)
		} else {
			s.Skipped = append(s.Skipped, path)
		}
	case name == "omniocular.zip":
		info, err := entry.Info()
		if err != nil {
			return err
		}
		s.pack.Path = path
		s.pack.ArchiveSize = info.Size()
	case strings.HasSuffix(name, ".zip"):
		file, ok := resourceName(path, strings.TrimSuffix(name, ".zip"))
		if !ok {
			return nil
		}
		if file.Version == "" {
			info, err := entry.Info()
			if err != nil {
				return err
			}
			file.ArchiveSize = info.Size()
		}
		s.Files = append(s.Files, file)
	case name == "pack.mcmeta":
		dir := filepath.Dir(path)
		if file, ok := resourceName(dir, strings.ToLower(filepath.Base(dir))); ok {
			s.Files = append(s.Files, file)
		}
	case strings.HasSuffix(name, ".xml") && strings.EqualFold(filepath.Base(filepath.Dir(path)), "OmniOcular"):
		info, err := entry.Info()
		if err != nil {
			return err
		}
		s.pack.ScriptDate = max(s.pack.ScriptDate, info.ModTime().Format(time.DateOnly))
		if s.pack.Path == "" {
			s.pack.Path = filepath.Dir(path)
		}
	}
	return nil
}
