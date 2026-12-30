// Package github reads public release metadata and remote version tags.
package github

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"sync"
	"time"
)

type Feed int

const (
	Latest Feed = iota
	Assets
	Weekly
	DevBuild
	GitTags
)

type Source struct {
	Repo string
	Feed Feed
}

type Release struct {
	Tag        string    `json:"tag_name"`
	Published  time.Time `json:"published_at"`
	Draft      bool      `json:"draft"`
	Prerelease bool      `json:"prerelease"`
	Assets     []Asset   `json:"assets"`
}

type Asset struct {
	Name string `json:"name"`
	Size int64  `json:"size"`
}

type Snapshot struct {
	Releases []Release
	Checked  time.Time
}

type Client struct {
	http     http.Client
	mu       sync.Mutex
	cache    map[Source]Snapshot
	apiReset time.Time
}

func New() *Client {
	return &Client{
		cache: make(map[Source]Snapshot),
	}
}

// Load reuses successful responses for five minutes across directories and retries.
func (c *Client) Load(ctx context.Context, source Source) (Snapshot, error) {
	c.mu.Lock()
	snapshot, ok := c.cache[source]
	reset := c.apiReset
	c.mu.Unlock()
	if ok && time.Since(snapshot.Checked) < 5*time.Minute {
		return snapshot, nil
	}
	if (source.Feed == Assets || source.Feed == Weekly || source.Feed == DevBuild) && time.Now().Before(reset) {
		return Snapshot{}, limitError(reset)
	}

	ctx, cancel := context.WithTimeout(ctx, 12*time.Second)
	defer cancel()
	releases, err := c.fetch(ctx, source)
	if err != nil {
		switch {
		case errors.Is(ctx.Err(), context.Canceled):
			return Snapshot{}, context.Canceled
		case errors.Is(err, context.DeadlineExceeded) || errors.Is(ctx.Err(), context.DeadlineExceeded):
			return Snapshot{}, errors.New("连接 GitHub 超时，请稍后重试")
		}
		return Snapshot{}, err
	}
	if len(releases) == 0 {
		return Snapshot{}, errors.New("仓库尚未发布可用版本")
	}
	snapshot = Snapshot{Releases: releases, Checked: time.Now()}
	c.mu.Lock()
	c.cache[source] = snapshot
	c.mu.Unlock()
	return snapshot, nil
}

func (c *Client) fetch(ctx context.Context, source Source) ([]Release, error) {
	switch source.Feed {
	case GitTags:
		return gitTags(ctx, source.Repo)
	case Assets, Weekly, DevBuild:
		return c.releases(ctx, source)
	case Latest:
		return c.latest(ctx, source.Repo)
	default:
		return nil, fmt.Errorf("未知发布渠道 %d", source.Feed)
	}
}
