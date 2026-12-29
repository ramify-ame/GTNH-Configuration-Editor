package configfile

import "strings"

type rankSection struct {
	position  int
	newline   string
	indent    string
	duplicate bool
}

// ParseRanks reads the rank ID separately from optional inheritance and tag declarations.
func ParseRanks(raw string) Document {
	doc := Document{Text: raw, fields: make(map[Key]Field), ranks: make(map[string]*rankSection)}
	var section *rankSection
	var group string
	newline := "\n"
	if strings.Contains(raw, "\r\n") {
		newline = "\r\n"
	}
	offset := 0
	for line := range strings.Lines(raw) {
		begin := offset
		offset += len(line)
		content, _, _ := strings.Cut(strings.TrimPrefix(line, "\uFEFF"), "//")
		content, _, _ = strings.Cut(content, "#")
		text := strings.TrimSpace(content)
		if strings.HasPrefix(text, "[") && strings.HasSuffix(text, "]") {
			name, _, _ := strings.Cut(text[1:len(text)-1], " is ")
			name, _, _ = strings.Cut(name, " extends ")
			group = strings.TrimSpace(name)
			section = nil
			if group == "" {
				continue
			}
			if previous, ok := doc.ranks[group]; ok {
				previous.duplicate = true
				continue
			}
			section = &rankSection{
				position: begin + len(strings.TrimRight(line, "\r\n")),
				newline:  newline,
			}
			doc.ranks[group] = section
			doc.RankNames = append(doc.RankNames, group)
			continue
		}
		if section == nil || text == "" {
			continue
		}
		name, tail, ok := strings.Cut(content, ":")
		if !ok {
			continue
		}
		section.indent = name[:len(name)-len(strings.TrimLeft(name, " \t"))]
		tail = strings.TrimLeft(tail, " \t")
		value := strings.TrimSpace(tail)
		start := begin + len(content) - len(tail)
		if len(value) >= 2 && strings.HasPrefix(value, "\"") && strings.HasSuffix(value, "\"") {
			start++
			value = value[1 : len(value)-1]
		}
		doc.add(Key{Group: group, Name: strings.TrimSpace(name)}, Field{
			Value:     value,
			start:     start,
			lineStart: begin,
			lineEnd:   offset,
		})
	}
	return doc
}

// permission represents a missing override as an insertion point in an existing rank.
func (doc Document) permission(group, name string) (Field, bool) {
	section, ok := doc.ranks[group]
	if !ok {
		return Field{}, false
	}
	field, found := doc.fields[Key{Group: group, Name: name}]
	if !found {
		field.start = section.position
		field.prefix = section.newline + section.indent + name + ": "
	}
	field.Duplicate = field.Duplicate || section.duplicate
	return field, true
}
