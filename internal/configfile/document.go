// Package configfile locates editable values and preserves the surrounding file bytes.
package configfile

import (
	"slices"
	"strings"
)

type Key struct {
	Group string
	Type  string
	Name  string
}

type Field struct {
	Value     string
	Duplicate bool
	start     int
	lineStart int
	lineEnd   int
	prefix    string
}

type Document struct {
	Text      string
	RankNames []string
	fields    map[Key]Field
	lists     map[Key]bool
	ranks     map[string]*rankSection
}

type Edit struct {
	Field Field
	Value string
}

func (doc Document) add(key Key, field Field) {
	_, field.Duplicate = doc.fields[key]
	doc.fields[key] = field
}

func (doc Document) Lookup(key Key) (Field, bool) {
	if doc.ranks != nil {
		return doc.permission(key.Group, key.Name)
	}
	field, ok := doc.fields[key]
	return field, ok
}

// Replace applies changes in byte order, preserving the order of new permissions at a shared position.
func (doc Document) Replace(edits []Edit) string {
	slices.SortStableFunc(edits, func(a, b Edit) int {
		return a.Field.start - b.Field.start
	})
	var out strings.Builder
	out.Grow(len(doc.Text))
	cursor := 0
	for _, edit := range edits {
		f := edit.Field
		if edit.Value == "" && f.lineEnd > 0 {
			out.WriteString(doc.Text[cursor:f.lineStart])
			cursor = f.lineEnd
			continue
		}
		out.WriteString(doc.Text[cursor:f.start])
		out.WriteString(f.prefix)
		out.WriteString(edit.Value)
		cursor = f.start + len(f.Value)
	}
	out.WriteString(doc.Text[cursor:])
	return out.String()
}
