package updates

import (
	"context"

	"trico/gtnh/internal/github"
)

type response struct {
	source   github.Source
	snapshot github.Snapshot
	err      error
}

// Check groups shared releases, limits in-flight requests and publishes each completed row.
func (report *Report) Check(ctx context.Context, client *github.Client, publish func(Row)) {
	groups := make(map[github.Source][]int)
	for i, row := range report.Rows {
		source := sourceFor(row.File)
		groups[source] = append(groups[source], i)
	}
	jobs := make(chan github.Source, len(groups))
	for source := range groups {
		jobs <- source
	}
	close(jobs)
	results := make(chan response)
	for range min(4, len(groups)) {
		go func() {
			for source := range jobs {
				snapshot, err := client.Load(ctx, source)
				results <- response{source, snapshot, err}
			}
		}()
	}
	for range len(groups) {
		result := <-results
		for _, index := range groups[result.source] {
			row := &report.Rows[index]
			row.resolve(result.source.Feed, result.snapshot, result.err)
			publish(*row)
		}
	}
}
