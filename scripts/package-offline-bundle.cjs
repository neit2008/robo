const fs = require('fs');
const path = require('path');
const AdmZip = require('adm-zip');

const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const downloadsDir = path.join(publicDir, 'downloads');

if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}
if (!fs.existsSync(downloadsDir)) {
  fs.mkdirSync(downloadsDir, { recursive: true });
}

// 1. Create a lightweight Windows 1-Click Desktop Launcher + Offline Package
function createOfflineBundle() {
  console.log('1. Creating Windows Desktop Portable Package (Fast Download)...');
  const zip = new AdmZip();
  const distDir = path.join(rootDir, 'dist');

  if (fs.existsSync(distDir)) {
    zip.addLocalFolder(distDir, 'app');
  }

  // Windows 1-click Launcher script (runs in Microsoft Edge / Chrome App Mode, standalone window!)
  const launcherBat = `@echo off
chcp 65001 >nul
title 智能制造学院实验中心 - 工业机器人虚拟实验平台
echo ===================================================================
echo     智能制造学院实验中心 - 工业机器人虚拟实验平台
echo                    Windows 桌面极速启动器
echo ===================================================================
echo 正在启动桌面独立窗口模式...

set CURRENT_DIR=%~dp0
set APP_HTML="%CURRENT_DIR%app\\index.html"

:: 检查本地是否存在 Microsoft Edge (Windows 10/11 标配)
if exist "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" (
    start "" "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" --app="file:///%CURRENT_DIR%app/index.html" --window-size=1440,900
    exit
)
if exist "%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe" (
    start "" "%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe" --app="file:///%CURRENT_DIR%app/index.html" --window-size=1440,900
    exit
)

:: 检查 Google Chrome
if exist "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" (
    start "" "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" --app="file:///%CURRENT_DIR%app/index.html" --window-size=1440,900
    exit
)
if exist "%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe" (
    start "" "%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe" --app="file:///%CURRENT_DIR%app/index.html" --window-size=1440,900
    exit
)

:: 默认浏览器唤起
start "" "%APP_HTML%"
exit
`;
  zip.addFile('【双击运行】工业机器人实验平台.bat', Buffer.from(launcherBat, 'utf-8'));

  // Desktop Shortcut Creator VBScript (creates a direct icon on user's Windows Desktop)
  const createShortcutVbs = `Set WshShell = CreateObject("WScript.Shell")
strDesktop = WshShell.SpecialFolders("Desktop")
Set oShellLink = WshShell.CreateShortcut(strDesktop & "\\工业机器人虚拟实验平台.lnk")
strCurDir = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
oShellLink.TargetPath = strCurDir & "\\【双击运行】工业机器人实验平台.bat"
oShellLink.WorkingDirectory = strCurDir
oShellLink.WindowStyle = 1
oShellLink.Description = "智能制造学院实验中心 - 工业机器人虚拟实验平台"
oShellLink.Save
WScript.Echo "桌面快捷方式已成功创建到您的 Windows 桌面上！"
`;
  zip.addFile('【一键发送快捷方式到桌面】.vbs', Buffer.from(createShortcutVbs, 'utf-8'));

  // Readme text
  const readme = `===================================================================
智能制造学院实验中心 - 工业机器人虚拟实验平台 (Windows 绿色便携版)
===================================================================

【使用方法】：
1. 将本压缩包解压到您的电脑任意目录（例如 D:\\ 盘或桌面）；
2. 双击运行【双击运行】工业机器人实验平台.bat 即可立即全屏独立窗口实操！
3. 也可双击【一键发送快捷方式到桌面】.vbs，系统将自动在您的 Windows 桌面上生成专属启动图标。

【特点】：
- 绿色免安装，无需管理员权限，解压即用；
- 100% 支持离线脱机运行；
- 界面适配 1080P/2K/4K 分辨率，包含完整六轴机器人运动学控制、示教编程、真实准入考核与实验报告生成系统。
`;
  zip.addFile('使用说明(必读).txt', Buffer.from(readme, 'utf-8'));

  const zipPath = path.join(downloadsDir, '工业机器人虚拟实验平台-Windows桌面极速便携版.zip');
  zip.writeZip(zipPath);
  const stat = fs.statSync(zipPath);
  console.log(`[Portable Bundle] Created: ${zipPath} (${(stat.size / 1024 / 1024).toFixed(2)} MB)`);
}

function main() {
  createOfflineBundle();
  console.log('Finished generating packages!');
}

main();
