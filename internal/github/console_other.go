//go:build !windows

package github

import "os/exec"

func hideConsole(*exec.Cmd) {}
