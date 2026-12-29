// Package catalog describes editable settings and their on-disk formats.
package catalog

type Range struct {
	Min  float64 `json:"min"`
	Max  float64 `json:"max"`
	Step float64 `json:"step"`
	Unit string  `json:"unit"`
}

type Option struct {
	ID            string `json:"id"`
	Section       string `json:"section"`
	Mod           string `json:"mod"`
	Title         string `json:"title"`
	Hint          string `json:"hint"`
	Detail        string `json:"detail"`
	Group         string `json:"group"`
	Type          string `json:"type"`
	AlternateType string `json:"-"`
	Key           string `json:"key"`
	Default       string `json:"default"`
	Preset        string `json:"preset"`
	Suggestion    string `json:"suggestion,omitempty"`
	Timer         string `json:"timer,omitempty"`
	Range         *Range `json:"range,omitempty"`
	Restart       bool   `json:"restart"`
}

type File struct {
	Paths    []string
	Options  []Option
	Optional []Option
	Ranks    bool
}

var shared = []File{pollution, neverResetWand, tenkeiWand, miner, torches, network, sorter, utilities, ranks}
var client = append([]File{perspective}, shared...)

func Files(server bool) []File {
	if server {
		return shared
	}
	return client
}
