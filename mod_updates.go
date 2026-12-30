package main

import (
	"context"
	"time"

	"github.com/wailsapp/wails/v2/pkg/runtime"

	"trico/gtnh/internal/updates"
)

func (a *App) ChooseModDirectory() (string, error) {
	return runtime.OpenDirectoryDialog(a.ctx, runtime.OpenDialogOptions{
		Title:           "选择模组文件夹、整合包目录或游戏实例",
		ShowHiddenFiles: true,
	})
}

// ModUpdates keeps local browsing offline and streams results only for an explicit query.
func (a *App) ModUpdates(folder string, online bool) (updates.Report, error) {
	report, err := updates.Read(folder)
	if err != nil || !online {
		return report, err
	}
	ctx, cancel := context.WithTimeout(a.ctx, 50*time.Second)
	defer cancel()
	unsubscribe := runtime.EventsOnce(a.ctx, "stop-mod-query", func(...interface{}) {
		cancel()
	})
	defer unsubscribe()
	runtime.EventsEmit(a.ctx, "mods-found", report)
	report.Check(ctx, a.github, func(row updates.Row) {
		runtime.EventsEmit(a.ctx, "mod-checked", row)
	})
	return report, nil
}
