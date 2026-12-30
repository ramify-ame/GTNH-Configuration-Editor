package github

import (
	"context"
	"errors"
	"os"
	"os/exec"
	"strings"
	"time"
)

// gitTags lets Git use its own signed-in account for GTNH-Omni without requesting credentials.
func gitTags(ctx context.Context, repo string) ([]Release, error) {
	cmd := exec.CommandContext(ctx, "git",
		"-c", "credential.interactive=false",
		"ls-remote", "--tags", "--refs", "--sort=-version:refname",
		"https://github.com/"+repo+".git",
	)
	cmd.Env = append(os.Environ(), "GIT_TERMINAL_PROMPT=0", "GCM_INTERACTIVE=never")
	cmd.WaitDelay = time.Second
	hideConsole(cmd)
	out, err := cmd.Output()
	if errors.Is(err, exec.ErrNotFound) {
		return nil, errors.New("查询 GTNH-Omni 需要安装 Git，并用有权限的 GitHub 账号登录")
	}
	if err != nil {
		return nil, errors.New("无法读取 GTNH-Omni 远端标签，请检查 Git 网络连接和账号访问权限")
	}
	var tags []Release
	for line := range strings.Lines(string(out)) {
		if _, tag, ok := strings.Cut(line, "\trefs/tags/"); ok {
			tags = append(tags, Release{Tag: strings.TrimSpace(tag)})
		}
	}
	return tags, nil
}
