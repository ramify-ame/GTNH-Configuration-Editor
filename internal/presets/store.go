// Package presets stores named selections independently of game installations.
package presets

import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"slices"

	"github.com/natefinch/atomic"
)

type Entry struct {
	ID    string `json:"id"`
	Label string `json:"label"`
	Value string `json:"value"`
}

type Preset struct {
	Name    string  `json:"name"`
	Entries []Entry `json:"entries"`
}

type Store struct {
	file string
}

func New(configDir string) *Store {
	return &Store{file: filepath.Join(configDir, "GTNH配置助手", "presets.json")}
}

func (s *Store) List() ([]Preset, error) {
	data, err := os.ReadFile(s.file)
	if errors.Is(err, os.ErrNotExist) {
		return []Preset{}, nil
	}
	if err != nil {
		return nil, err
	}
	var library []Preset
	if err := json.Unmarshal(data, &library); err != nil {
		return nil, fmt.Errorf("无法读取预设文件 %s，%w", s.file, err)
	}
	return library, nil
}

func (s *Store) Save(preset Preset) error {
	library, err := s.List()
	if err != nil {
		return err
	}
	return s.write(append([]Preset{preset}, without(library, preset.Name)...))
}

func (s *Store) Delete(name string) ([]Preset, error) {
	library, err := s.List()
	if err != nil {
		return nil, err
	}
	library = without(library, name)
	return library, s.write(library)
}

func without(library []Preset, name string) []Preset {
	return slices.DeleteFunc(library, func(p Preset) bool {
		return p.Name == name
	})
}

func (s *Store) write(library []Preset) error {
	data, err := json.MarshalIndent(library, "", "  ")
	if err != nil {
		return err
	}
	if err := os.MkdirAll(filepath.Dir(s.file), 0755); err != nil {
		return err
	}
	return atomic.WriteFile(s.file, bytes.NewReader(data))
}
