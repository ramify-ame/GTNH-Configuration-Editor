package github

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"
)

// latest reads the release redirect without transferring the release page.
func (c *Client) latest(ctx context.Context, repo string) ([]Release, error) {
	client := c.http
	client.CheckRedirect = func(*http.Request, []*http.Request) error {
		return http.ErrUseLastResponse
	}
	resp, err := get(ctx, &client, "https://github.com/"+repo+"/releases/latest")
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	location, err := resp.Location()
	if err != nil {
		return nil, errors.New("GitHub 未返回最新发布链接")
	}
	_, tag, ok := strings.Cut(location.Path, "/releases/tag/")
	if !ok || tag == "" {
		return nil, errors.New("未找到正式发布标签，请查看仓库")
	}
	return []Release{{Tag: tag}}, nil
}

// releases fetches asset names for projects with separate builds, libraries or rolling tags.
func (c *Client) releases(ctx context.Context, source Source) ([]Release, error) {
	path := "/releases?per_page=12"
	switch source.Feed {
	case Weekly:
		path = "/releases?per_page=100"
	case DevBuild:
		path = "/releases/tags/dev-build"
	}
	resp, err := get(ctx, &c.http, "https://api.github.com/repos/"+source.Repo+path)
	if err != nil {
		if reset, limited := err.(limitError); limited {
			c.mu.Lock()
			c.apiReset = time.Time(reset)
			c.mu.Unlock()
		}
		return nil, err
	}
	defer resp.Body.Close()
	decoder := json.NewDecoder(resp.Body)
	var releases []Release
	if source.Feed == DevBuild {
		releases = make([]Release, 1)
		err = decoder.Decode(&releases[0])
	} else {
		err = decoder.Decode(&releases)
	}
	if err != nil {
		return nil, fmt.Errorf("无法读取 GitHub 发布记录，%w", err)
	}
	return releases, nil
}

func get(ctx context.Context, client *http.Client, address string) (*http.Response, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, address, nil)
	if err != nil {
		return nil, err
	}
	req.Header.Set("User-Agent", "GTNH-Configuration-Editor")
	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("连接 GitHub 失败，%w", err)
	}
	if resp.StatusCode >= 400 {
		resp.Body.Close()
		return nil, statusError(resp)
	}
	return resp, nil
}

type limitError time.Time

func (reset limitError) Error() string {
	return "GitHub 查询额度已用完，请在 " + time.Time(reset).Format("15:04:05") + " 后重试"
}

func statusError(resp *http.Response) error {
	switch resp.StatusCode {
	case http.StatusNotFound:
		return errors.New("找不到仓库或该发布，可能需要访问权限")
	case http.StatusForbidden, http.StatusTooManyRequests:
		if resp.Header.Get("X-RateLimit-Remaining") == "0" {
			if reset, err := strconv.ParseInt(resp.Header.Get("X-RateLimit-Reset"), 10, 64); err == nil {
				return limitError(time.Unix(reset, 0))
			}
		}
		return fmt.Errorf("GitHub 限制了访问，请稍后重试（HTTP %d）", resp.StatusCode)
	default:
		return fmt.Errorf("GitHub 返回 HTTP %d", resp.StatusCode)
	}
}
