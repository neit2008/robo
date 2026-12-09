const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const AdmZip = require('adm-zip');

const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const downloadsDir = path.join(publicDir, 'downloads');
const offlineDistDir = path.join(rootDir, 'dist_offline');
const offlineHtmlPath = path.join(offlineDistDir, 'index.html');

fs.mkdirSync(downloadsDir, { recursive: true });

// Remove legacy/broken Chinese-named archive if present
const legacyZip = path.join(downloadsDir, '工业机器人虚拟实验平台-Windows桌面极速便携版.zip');
if (fs.existsSync(legacyZip)) {
  fs.unlinkSync(legacyZip);
}

console.log('1. Building self-contained offline desktop bundle (single-file, zero file:// CORS)...');
execSync('npx vite build --config vite.offline.config.ts', {
  cwd: rootDir,
  stdio: 'inherit',
});

if (!fs.existsSync(offlineHtmlPath)) {
  throw new Error('Offline build failed: dist_offline/index.html was not created.');
}

const offlineHtmlBuffer = fs.readFileSync(offlineHtmlPath);
if (offlineHtmlBuffer.length < 100 * 1024) {
  throw new Error(`Offline HTML unexpectedly small (${offlineHtmlBuffer.length} bytes).`);
}

// 2. Write standalone single-file HTML for 1-click download & double-click launch
const standaloneHtmlTarget = path.join(downloadsDir, 'robot-lab-offline-standalone.html');
fs.writeFileSync(standaloneHtmlTarget, offlineHtmlBuffer);
console.log(
  `[Standalone HTML] Created: ${standaloneHtmlTarget} (${(offlineHtmlBuffer.length / 1024 / 1024).toFixed(2)} MB)`
);

// 3. Create Windows Desktop Portable ZIP package with standalone Edge/Chrome App-mode launcher
console.log('2. Packaging Windows Desktop Portable ZIP...');
const zip = new AdmZip();

// Add the self-contained single-file app (opens cleanly via file:// with ZERO CORS issues)
zip.addFile('app/index.html', offlineHtmlBuffer);

// Windows 1-click Launcher script (CRLF line endings for cmd.exe reliability)
const launcherBat = [
  '@echo off',
  'chcp 65001 >nul',
  'title 工业机器人虚拟实验平台',
  'setlocal',
  'set "CURRENT_DIR=%~dp0"',
  'set "APP_FILE=%CURRENT_DIR%app\\index.html"',
  'if not exist "%APP_FILE%" (',
  '  echo 未找到离线核心程序 app\\index.html，请确认压缩包已完整解压后再双击运行！',
  '  pause',
  '  exit /b 1',
  ')',
  'set "APP_URL=file:///%APP_FILE:\\=/%"',
  '',
  'if exist "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" (',
  '  start "" "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" --app="%APP_URL%" --window-size=1440,900',
  '  exit /b 0',
  ')',
  'if exist "%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe" (',
  '  start "" "%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe" --app="%APP_URL%" --window-size=1440,900',
  '  exit /b 0',
  ')',
  'if exist "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" (',
  '  start "" "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" --app="%APP_URL%" --window-size=1440,900',
  '  exit /b 0',
  ')',
  'if exist "%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe" (',
  '  start "" "%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe" --app="%APP_URL%" --window-size=1440,900',
  '  exit /b 0',
  ')',
  'start "" "%APP_FILE%"',
  'exit /b 0',
  '',
].join('\r\n');

// Use ASCII filenames inside ZIP to guarantee 100% compatibility with Windows built-in Explorer ZIP extractor (which can mangle UTF-8 ZIP entries on Chinese Windows GBK systems!)
zip.addFile('Start-RobotLab.bat', Buffer.from(launcherBat, 'utf-8'));

const createShortcutVbs = [
  'Set WshShell = CreateObject("WScript.Shell")',
  'Set fso = CreateObject("Scripting.FileSystemObject")',
  'strDesktop = WshShell.SpecialFolders("Desktop")',
  'strCurDir = fso.GetParentFolderName(WScript.ScriptFullName)',
  'Set oShellLink = WshShell.CreateShortcut(strDesktop & "\\RobotLab-Desktop.lnk")',
  'oShellLink.TargetPath = strCurDir & "\\Start-RobotLab.bat"',
  'oShellLink.WorkingDirectory = strCurDir',
  'oShellLink.WindowStyle = 7',
  'oShellLink.Description = "Industrial Robot Virtual Lab"',
  'oShellLink.Save',
  'MsgBox "Desktop shortcut created successfully! (RobotLab-Desktop)", 64, "Robot Lab"',
  '',
].join('\r\n');
zip.addFile('Create-Desktop-Shortcut.vbs', Buffer.from(createShortcutVbs, 'utf-8'));

const readme = [
  '===================================================================',
  '工业机器人虚拟实验平台 (Windows 离线桌面便携版)',
  '===================================================================',
  '',
  '【使用方法】（请先解压全部文件，不要在压缩包预览窗口中直接双击）：',
  '1. 右键本压缩包 -> 选择「全部解压缩」到桌面或任意文件夹；',
  '2. 双击运行 Start-RobotLab.bat，即可自动以独立大屏桌面窗口启动系统；',
  '   （或者直接双击 app\\index.html 也可以立即在浏览器中离线打开）',
  '3. 双击 Create-Desktop-Shortcut.vbs 可一键在 Windows 桌面创建快捷方式。',
  '',
  '【核心特点】：',
  '- 单文件自包含架构：所有脚本、样式、3D 仿真引擎与思政案例图片全部内嵌，',
  '  完全支持离线脱网运行，无跨域白屏问题；',
  '- 支持 FANUC R-0iB 与 LR Mate 200iD 双机型工位切换、安全准入考核、',
  '  虚拟示教编程、三自由度运动学分析、课程思政案例研学及 PDF 报告一键导出。',
  '',
  '工业机器人虚拟实验教学平台',
  '',
].join('\r\n');
zip.addFile('README-使用说明.txt', Buffer.from('\uFEFF' + readme, 'utf-8'));

const zipPath = path.join(downloadsDir, 'robot-lab-windows-portable.zip');
zip.writeZip(zipPath);

// Verify generated ZIP integrity
const verifyZip = new AdmZip(zipPath);
const entries = verifyZip.getEntries();
const stat = fs.statSync(zipPath);
if (stat.size < 100 * 1024 || entries.length < 4) {
  throw new Error('Generated ZIP failed integrity check.');
}

// Clean up temporary dist_offline directory
fs.rmSync(offlineDistDir, { recursive: true, force: true });

console.log(
  `[Portable ZIP] Created & verified: ${zipPath} (${(stat.size / 1024 / 1024).toFixed(2)} MB, ${entries.length} entries)`
);
