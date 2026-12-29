package main

import (
	"embed"
	"log"
	"os"
	"path/filepath"

	"github.com/wailsapp/wails/v2"
	"github.com/wailsapp/wails/v2/pkg/options"
	"github.com/wailsapp/wails/v2/pkg/options/assetserver"
	"github.com/wailsapp/wails/v2/pkg/options/windows"

	"trico/gtnh/internal/presets"
)

//go:embed all:frontend/dist
var assets embed.FS

func main() {
	configDir, err := os.UserConfigDir()
	if err != nil {
		log.Fatal(err)
	}
	app := &App{}
	err = wails.Run(&options.App{
		Title:            "GTNH 配置助手",
		Width:            1140,
		Height:           838,
		MinWidth:         780,
		MinHeight:        550,
		BackgroundColour: options.NewRGB(18, 20, 25),
		AssetServer:      &assetserver.Options{Assets: assets},
		Bind:             []interface{}{app, presets.New(configDir)},
		OnStartup:        app.startup,
		OnBeforeClose:    app.beforeClose,
		DragAndDrop:      &options.DragAndDrop{EnableFileDrop: true},
		Windows: &windows.Options{
			Theme:               windows.Dark,
			WebviewUserDataPath: filepath.Join(configDir, "GTNH配置助手.exe"),
			CustomTheme: &windows.ThemeSettings{
				DarkModeTitleBar:         windows.RGB(23, 26, 32),
				DarkModeTitleBarInactive: windows.RGB(23, 26, 32),
				DarkModeTitleText:        windows.RGB(225, 228, 234),
			},
			DisablePinchZoom: true,
			WindowClassName:  "TricoGTNHConfig",
			Messages:         windowMessages(),
		},
	})
	if err != nil {
		log.Fatal(err)
	}
}

func windowMessages() *windows.Messages {
	messages := windows.DefaultMessages()
	messages.InstallationRequired = "GTNH 配置助手需要 Microsoft Edge WebView2 运行时。按确定下载并安装。"
	messages.UpdateRequired = "请更新 Microsoft Edge WebView2 运行时。按确定下载并安装。"
	messages.MissingRequirements = "缺少运行组件"
	messages.Webview2NotInstalled = "未安装 WebView2 运行时"
	messages.Error = "启动失败"
	messages.FailedToInstall = "安装 WebView2 失败"
	messages.DownloadPage = "需要 Microsoft Edge WebView2 运行时。按确定打开下载页。最低版本为 "
	messages.PressOKToInstall = "按确定安装。"
	messages.ContactAdmin = "请先安装 Microsoft Edge WebView2 运行时。"
	messages.WebView2ProcessCrash = "WebView2 意外退出，请重新启动配置助手。"
	return messages
}
