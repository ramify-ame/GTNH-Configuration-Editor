package catalog

import (
	"fmt"
	"strconv"
	"strings"
)

// Normalize converts one user entry to the literal accepted by the mod.
func (o Option) Normalize(value string) (string, error) {
	value = strings.TrimSpace(value)
	if value == "" && o.Section == "su-rank" {
		return "", nil
	}
	if o.Timer != "" {
		return o.duration(value)
	}
	if o.Type == "B" {
		switch strings.ToLower(value) {
		case "true":
			return "true", nil
		case "false":
			return "false", nil
		}
		return "", fmt.Errorf("「%s」只接受开或关", o.Title)
	}
	var n float64
	if o.Type == "I" {
		whole, err := strconv.ParseInt(value, 10, 32)
		if err != nil {
			return "", fmt.Errorf("「%s」需要填写整数", o.Title)
		}
		n = float64(whole)
	} else {
		decimal, err := strconv.ParseFloat(value, 64)
		if err != nil {
			return "", fmt.Errorf("「%s」需要填写数字", o.Title)
		}
		n = decimal
	}
	if n >= o.Range.Min && n <= o.Range.Max {
		return strconv.FormatFloat(n, 'f', -1, 64), nil
	}
	return "", fmt.Errorf("「%s」的范围为 %g 至 %g", o.Title, o.Range.Min, o.Range.Max)
}
