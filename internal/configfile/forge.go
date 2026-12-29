package configfile

import "strings"

// ParseForge indexes scalars and notes nonempty lists without treating list rows as settings.
func ParseForge(raw string) Document {
	doc := Document{Text: raw, fields: make(map[Key]Field), lists: make(map[Key]bool)}
	var groups []string
	var list Key
	offset := 0
	for line := range strings.Lines(raw) {
		offset += len(line)
		line = strings.TrimPrefix(line, "\uFEFF")
		start := offset - len(line)
		content, _, _ := strings.Cut(line, "#")
		text := strings.TrimSpace(content)
		if list.Name != "" {
			if text == ">" {
				list = Key{}
			} else if text != "" {
				doc.lists[list] = true
			}
			continue
		}
		if text == "" {
			continue
		}
		if head, tail, ok := strings.Cut(content, "="); ok {
			kind, name, typed := strings.Cut(strings.TrimSpace(head), ":")
			if !typed || (kind != "B" && kind != "I" && kind != "D" && kind != "S") {
				continue
			}
			key := Key{
				Group: strings.Join(groups, "."),
				Type:  kind,
				Name:  unquote(name),
			}
			tail = strings.TrimLeft(tail, " \t")
			doc.add(key, Field{
				Value: strings.TrimSpace(tail),
				start: start + len(content) - len(tail),
			})
			continue
		}
		switch {
		case strings.HasSuffix(text, "<"):
			kind, name, _ := strings.Cut(strings.TrimSuffix(text, "<"), ":")
			list = Key{Group: strings.Join(groups, "."), Type: kind, Name: unquote(name)}
		case strings.HasSuffix(text, "{"):
			name := unquote(strings.TrimSuffix(text, "{"))
			groups = append(groups, strings.ToLower(name))
		case text == "}" && len(groups) > 0:
			groups = groups[:len(groups)-1]
		}
	}
	return doc
}

func unquote(text string) string {
	return strings.Trim(strings.TrimSpace(text), "\"")
}

func (doc Document) HasListEntries(key Key) bool {
	return doc.lists[key]
}
