package updates

import (
	"cmp"
	"regexp"
	"strings"
)

var versionPattern = regexp.MustCompile(`(?i)^v?(\d+(?:\.\d+)*)(?:[-.]?(dev\.dev|alpha|beta|rc|hotfix)[.-]?(\d+(?:\.\d+)*)?)?$`)

var stages = map[string]int{"dev.dev": -4, "alpha": -3, "beta": -2, "rc": -1, "": 0, "hotfix": 1}

// compareVersions orders numeric segments, release stages and numbered development builds.
func compareVersions(local, remote string) (int, bool) {
	left := versionPattern.FindStringSubmatch(strings.ToLower(local))
	right := versionPattern.FindStringSubmatch(strings.ToLower(remote))
	if left == nil || right == nil {
		return 0, false
	}
	return cmp.Or(
		numberOrder(left[1], right[1]),
		cmp.Compare(stages[left[2]], stages[right[2]]),
		numberOrder(left[3], right[3]),
	), true
}

func numberOrder(a, b string) int {
	for a != "" || b != "" {
		partA, restA, _ := strings.Cut(a, ".")
		partB, restB, _ := strings.Cut(b, ".")
		partA = strings.TrimLeft(partA, "0")
		partB = strings.TrimLeft(partB, "0")
		if order := cmp.Or(cmp.Compare(len(partA), len(partB)), strings.Compare(partA, partB)); order != 0 {
			return order
		}
		a, b = restA, restB
	}
	return 0
}
