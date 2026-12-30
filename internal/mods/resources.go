package mods

import (
	"path/filepath"
	"regexp"
	"strings"
)

var (
	branchPack = regexp.MustCompile(`^modernity-(\d)\.?(\d+)\.?x-([0-9a-f]{7,40})$`)
	namedPack  = regexp.MustCompile(`^modernity-gtnh(-ui)?(?:-(\d{4}-\d{2}-\d{2}))?$`)
)

// ResourcePack recognizes the main and light UI archives, excluding addons and source bundles.
func ResourcePack(path string) (File, bool) {
	stem, ok := strings.CutSuffix(strings.ToLower(filepath.Base(path)), ".zip")
	if !ok {
		return File{}, false
	}
	return resourceName(path, stem)
}

func resourceName(path, stem string) (File, bool) {
	if match := branchPack.FindStringSubmatch(stem); match != nil {
		series := match[1] + "." + match[2] + ".x"
		return File{Project: modernity, Path: path, Variant: series, Version: match[3]}, true
	}
	match := namedPack.FindStringSubmatch(stem)
	if match == nil {
		return File{}, false
	}
	project := modernity
	if match[1] == "-ui" {
		project = modernityUI
	}
	return File{Project: project, Path: path, Version: match[2]}, true
}
