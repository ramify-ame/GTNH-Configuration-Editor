#Requires -Version 7.3

param(
    [switch]$InstallDependencies
)

$ErrorActionPreference = 'Stop'
$PSNativeCommandUseErrorActionPreference = $true
$env:GOOS = 'windows'
$env:GOARCH = 'amd64'

Push-Location -LiteralPath $PSScriptRoot
try {
    if ($InstallDependencies -or !(Test-Path -LiteralPath frontend/node_modules)) {
        npm.cmd --prefix frontend ci --ignore-scripts --no-audit --no-fund
    }
    $version = (Get-Content -Raw -LiteralPath frontend/package.json | ConvertFrom-Json).version
    $output = Join-Path (Split-Path -Parent $PSScriptRoot) "GTNH配置助手-$version.exe"
    npm.cmd --prefix frontend run build
    go-winres make --arch amd64
    go build -tags 'desktop,production' -trimpath -ldflags '-H windowsgui -s -w' -o $output .
    Write-Output "已构建 $output"
}
finally {
    Pop-Location
}
