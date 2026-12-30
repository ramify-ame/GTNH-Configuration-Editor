package mods

import (
	"path/filepath"
	"strings"
)

type File struct {
	Project
	Path        string `json:"path"`
	Version     string `json:"local"`
	Variant     string `json:"variant,omitempty"`
	ArchiveSize int64  `json:"-"`
	ScriptDate  string `json:"scriptDate,omitempty"`
}

// Jar identifies the distributable artifact and keeps its release track separate from its version.
func Jar(path string) (File, bool) {
	name := strings.ToLower(filepath.Base(path))
	stem, ok := strings.CutSuffix(name, ".jar")
	if !ok || auxiliary(stem) {
		return File{}, false
	}
	for _, project := range projects {
		if version, found := strings.CutPrefix(stem, project.ID+"-"); found {
			file := File{Project: project, Path: path}
			file.decode(version)
			return file, true
		}
	}
	return File{}, false
}

func auxiliary(stem string) bool {
	for _, suffix := range []string{"-dev", "-sources", "-javadoc", "-predowngrade", "-downgraded", "-preshadow"} {
		if strings.HasSuffix(stem, suffix) {
			return true
		}
	}
	return strings.Contains(stem, "-sources-") || strings.Contains(stem, "-predowngrade-") || strings.Contains(stem, "-dev-")
}

func (file *File) decode(version string) {
	switch file.ID {
	case "journeymap":
		version = strings.TrimPrefix(version, "1.7.10-")
		version, file.Variant, _ = strings.Cut(version, "-")
	case "simplification":
		version = strings.TrimPrefix(strings.TrimPrefix(version, "gts"), "-")
		version, file.Variant, _ = strings.Cut(version, "+")
	case "libertas", "myctmlib":
		if core, target, ok := strings.Cut(version, "-"); ok && strings.HasPrefix(target, "2") {
			version, file.Variant = core, target
		}
	case "messtech":
		if base, ext := strings.CutSuffix(version, "-ext"); ext {
			version, file.Variant = base, "ext"
		}
	case "sciencenotleisure":
		version, _, _ = strings.Cut(version, "+")
		if _, build, dev := strings.Cut(version, "-dev.dev-"); dev {
			branch, _, _ := strings.Cut(build, ".")
			file.Variant = "dev-" + branch
		}
	}
	file.Version = strings.TrimPrefix(version, "v")
}
