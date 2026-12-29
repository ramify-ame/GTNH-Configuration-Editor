package catalog

import (
	"fmt"
	"regexp"
	"strconv"
	"strings"
)

var backupInterval = regexp.MustCompile(`^0*[1-9][0-9]*[smhdw]$`)
var homeInterval = regexp.MustCompile(`^[0-9]+[tsmhdw]( [0-9]+[tsmhdw])*$`)

var ticks = map[byte]int64{
	't': 1,
	's': 20,
	'm': 1200,
	'h': 72000,
	'd': 1728000,
	'w': 12096000,
}

// duration keeps the user's units in both ServerUtilities time formats.
func (o Option) duration(value string) (string, error) {
	value = strings.ToLower(value)
	if o.Timer == "backup" {
		if !backupInterval.MatchString(value) {
			return "", fmt.Errorf("「%s」需要正整数和单位，例如 30m 或 1h", o.Title)
		}
		return value, nil
	}
	if !homeInterval.MatchString(value) {
		return "", fmt.Errorf("「%s」需要带单位的时间，例如 0s 或 1m 30s", o.Title)
	}
	if o.Timer == "warmup" {
		remaining := 5 * ticks['m']
		for part := range strings.SplitSeq(value, " ") {
			unit := ticks[part[len(part)-1]]
			count, err := strconv.ParseInt(part[:len(part)-1], 10, 64)
			if err != nil || count > remaining/unit {
				return "", fmt.Errorf("「%s」不能超过 5 分钟", o.Title)
			}
			remaining -= count * unit
		}
	}
	return value, nil
}
