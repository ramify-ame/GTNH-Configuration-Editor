package main

import (
	"context"
	"sync/atomic"

	"github.com/wailsapp/wails/v2/pkg/runtime"

	"trico/gtnh/internal/backup"
	"trico/gtnh/internal/editor"
	"trico/gtnh/internal/github"
)

type App struct {
	ctx     context.Context
	pending atomic.Bool
	github  *github.Client
}

func (a *App) startup(ctx context.Context) {
	a.ctx = ctx
	a.github = github.New()
}

func (a *App) beforeClose(ctx context.Context) bool {
	if !a.pending.Load() {
		return false
	}
	runtime.EventsEmit(ctx, "confirm-exit")
	return true
}

func (a *App) SetPending(pending bool) {
	a.pending.Store(pending)
}

func (a *App) ChooseDirectory(server bool) (string, error) {
	title := "选择客户端目录（.minecraft 或版本实例）"
	if server {
		title = "选择服务端根目录"
	}
	return runtime.OpenDirectoryDialog(a.ctx, runtime.OpenDialogOptions{
		Title:           title,
		ShowHiddenFiles: true,
	})
}

func (a *App) Load(folder string, server bool) (editor.Panel, error) {
	return editor.Load(folder, server)
}

func (a *App) Apply(root string, server bool, changes []backup.Change) (backup.Record, error) {
	return editor.Apply(root, server, changes)
}

func (a *App) Backups(root string) ([]backup.Record, error) {
	return backup.Recent(root)
}
