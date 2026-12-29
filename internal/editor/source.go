package editor

import (
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"slices"

	"trico/gtnh/internal/catalog"
	"trico/gtnh/internal/configfile"
)

type source struct {
	path    string
	options []catalog.Option
	doc     configfile.Document
}

// readSource uses the first installed path, indexing its contents only once.
func readSource(root string, file catalog.File) (source, error) {
	src := source{path: file.Paths[0], options: file.Options}
	if root == "" {
		return src, nil
	}
	for _, rel := range file.Paths {
		path := filepath.Join(root, rel)
		data, err := os.ReadFile(path)
		if errors.Is(err, os.ErrNotExist) {
			continue
		}
		src.path = rel
		if err != nil {
			if info, statErr := os.Stat(path); statErr == nil && info.IsDir() {
				continue
			}
			return src, err
		}
		if file.Ranks {
			src.doc = configfile.ParseRanks(string(data))
			if len(src.doc.RankNames) == 0 {
				return src, errors.New("ranks.txt 中没有权限组，请先让 ServerUtilities 生成权限组配置")
			}
			src.options = catalog.RankOptions(src.doc.RankNames)
		} else {
			src.doc = configfile.ParseForge(string(data))
			src.options = forgeOptions(src.doc, file)
		}
		return src, nil
	}
	return src, os.ErrNotExist
}

func key(opt catalog.Option) configfile.Key {
	return configfile.Key{Group: opt.Group, Type: opt.Type, Name: opt.Key}
}

func forgeOptions(doc configfile.Document, file catalog.File) []catalog.Option {
	options := file.Options
	for _, opt := range file.Optional {
		if _, found := doc.Lookup(key(opt)); found {
			options = append(slices.Clone(options), opt)
		}
	}
	for i, opt := range options {
		if opt.AlternateType == "" {
			continue
		}
		if _, found := doc.Lookup(key(opt)); !found {
			opt.Type = opt.AlternateType
			if _, found := doc.Lookup(key(opt)); found {
				options = slices.Clone(options)
				options[i] = opt
			}
		}
	}
	return options
}

func (s source) field(opt catalog.Option) (configfile.Field, error) {
	field, ok := s.doc.Lookup(key(opt))
	if !ok {
		return field, fmt.Errorf("未找到 %s 分组中的 %s:%s", opt.Group, opt.Type, opt.Key)
	}
	if field.Duplicate {
		return field, fmt.Errorf("分组 %s 或其中的 %s 重复，无法确定要改哪一处", opt.Group, opt.Key)
	}
	return field, nil
}
