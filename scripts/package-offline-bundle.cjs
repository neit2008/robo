const fs = require('fs');
const path = require('path');
const { execSync, execFileSync } = require('child_process');
const AdmZip = require('adm-zip');

const rootDir = path.resolve(__dirname, '..');
const publicDir = path.join(rootDir, 'public');
const downloadsDir = path.join(publicDir, 'downloads');
const offlineDistDir = path.join(rootDir, 'dist_offline');
const offlineHtmlPath = path.join(offlineDistDir, 'index.html');
const nsisBuildDir = path.join(rootDir, 'dist_nsis_tmp');

fs.mkdirSync(downloadsDir, { recursive: true });

// Remove legacy Chinese-named archive if present
const legacyZip = path.join(downloadsDir, '工业机器人虚拟实验平台-Windows桌面极速便携版.zip');
if (fs.existsSync(legacyZip)) {
  fs.unlinkSync(legacyZip);
}

/**
 * Locate the native Linux makensis binary cached by electron-builder.
 */
function findNsisRoot() {
  const candidates = [
    path.join(process.env.HOME || '/root', '.cache', 'electron-builder'),
    '/root/.cache/electron-builder',
  ];

  for (const base of candidates) {
    if (!fs.existsSync(base)) continue;
    const entries = fs.readdirSync(base, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory() && entry.name.startsWith('nsis-')) {
        const subDir = path.join(base, entry.name);
        const subEntries = fs.readdirSync(subDir, { withFileTypes: true });
        for (const sub of subEntries) {
          if (sub.isDirectory()) {
            const makensisPath = path.join(subDir, sub.name, 'linux', 'makensis');
            if (fs.existsSync(makensisPath)) {
              return { nsisRoot: path.join(subDir, sub.name), makensisPath };
            }
          }
        }
      }
    }
  }
  return null;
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

const readmeText = [
  '===================================================================',
  '工业机器人虚拟实验平台 (Windows 桌面离线版 v1.0.1)',
  '===================================================================',
  '',
  '【使用方法】：',
  '1. 如果使用 Windows 安装包 (.exe)：双击完成安装后，直接双击桌面「工业机器人虚拟实验平台」图标即可立即打开；',
  '   如需无地址栏的独立应用窗口，可在开始菜单中选择「工业机器人虚拟实验平台 (独立窗口模式)」。',
  '2. 如果使用绿色便携版 (.zip)：右键全部解压缩后，直接双击 app\\index.html 或 Start-RobotLab.bat 即可离线打开。',
  '',
  '【核心特点】：',
  '- 单文件自包含离线架构：内置完整 3D 运动学仿真、虚拟示教编程、安全准入考核、',
  '  课程思政案例研学及 PDF 报告导出引擎，完全支持断网脱机运行；',
  '- 支持 FANUC R-0iB 与 LR Mate 200iD 双机型工位切换与指导教师选择；',
  '- 桌面图标直连离线核心文件，彻底避免中文用户名路径、浏览器参数或杀毒软件误拦截导致的无法打开问题。',
  '',
  '工业机器人虚拟实验教学平台',
  '',
].join('\r\n');

// Fixed Windows launcher batch script: properly RFC-3986 encodes Chinese/space paths via .NET [Uri],
// wraps "--app=..." cleanly, and always falls back to default browser start.
const launcherBat = [
  '@echo off',
  'chcp 65001 >nul',
  'title 工业机器人虚拟实验平台',
  'setlocal',
  'set "CURRENT_DIR=%~dp0"',
  'set "APP_FILE=%CURRENT_DIR%app\\index.html"',
  'if not exist "%APP_FILE%" (',
  '  echo 未找到离线核心程序 app\\index.html，请确认安装包已完整安装或解压后再运行！',
  '  pause',
  '  exit /b 1',
  ')',
  '',
  'set "APP_URL="',
  'for /f "usebackq delims=" %%U in (`powershell -NoProfile -ExecutionPolicy Bypass -Command "[System.Uri]::new($env:APP_FILE).AbsoluteUri" 2^>nul`) do set "APP_URL=%%U"',
  '',
  'if defined APP_URL (',
  '  if exist "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" (',
  '    start "" "%ProgramFiles(x86)%\\Microsoft\\Edge\\Application\\msedge.exe" "--app=%APP_URL%" --window-size=1440,900',
  '    exit /b 0',
  '  )',
  '  if exist "%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe" (',
  '    start "" "%ProgramFiles%\\Microsoft\\Edge\\Application\\msedge.exe" "--app=%APP_URL%" --window-size=1440,900',
  '    exit /b 0',
  '  )',
  '  if exist "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" (',
  '    start "" "%ProgramFiles%\\Google\\Chrome\\Application\\chrome.exe" "--app=%APP_URL%" --window-size=1440,900',
  '    exit /b 0',
  '  )',
  '  if exist "%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe" (',
  '    start "" "%ProgramFiles(x86)%\\Google\\Chrome\\Application\\chrome.exe" "--app=%APP_URL%" --window-size=1440,900',
  '    exit /b 0',
  '  )',
  ')',
  '',
  ':: 兜底使用系统默认浏览器直接打开离线程序',
  'start "" "%APP_FILE%"',
  'exit /b 0',
  '',
].join('\r\n');

// 3. Build Full Windows NSIS Setup Installer (.exe)
// Desktop shortcut & Finish-page launch directly open $INSTDIR\app\index.html via Windows ShellExecute
// (100% reliable on all Windows 10/11 systems, Chinese usernames, spaces, and zero AV stub false-positives).
const nsisInfo = findNsisRoot();

if (nsisInfo) {
  console.log(`2. Compiling Windows Setup Installer using NSIS (${nsisInfo.nsisRoot})...`);
  fs.rmSync(nsisBuildDir, { recursive: true, force: true });
  fs.mkdirSync(path.join(nsisBuildDir, 'app'), { recursive: true });

  fs.writeFileSync(path.join(nsisBuildDir, 'app', 'index.html'), offlineHtmlBuffer);
  fs.writeFileSync(path.join(nsisBuildDir, 'Start-RobotLab.bat'), Buffer.from(launcherBat, 'utf-8'));
  fs.writeFileSync(path.join(nsisBuildDir, 'README-使用说明.txt'), Buffer.from('\uFEFF' + readmeText, 'utf-8'));

  const setupExeOut = path.join(downloadsDir, 'robot-lab-windows-setup.exe');
  const setupNsi = [
    'Unicode True',
    '!include "MUI2.nsh"',
    '',
    '!define APP_NAME "工业机器人虚拟实验平台"',
    '!define APP_VERSION "1.0.1"',
    '!define UNINST_KEY "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\RobotLabDesktop"',
    '',
    'Name "${APP_NAME} v${APP_VERSION}"',
    `OutFile "${setupExeOut}"`,
    'InstallDir "$LOCALAPPDATA\\Programs\\RobotLab"',
    'InstallDirRegKey HKCU "Software\\RobotLabDesktop" "InstallDir"',
    'RequestExecutionLevel user',
    'SetCompressor /SOLID lzma',
    '',
    '!define MUI_ABORTWARNING',
    '!define MUI_WELCOMEPAGE_TITLE "欢迎安装 ${APP_NAME}"',
    '!define MUI_WELCOMEPAGE_TEXT "本安装向导将在您的 Windows 电脑上安装「${APP_NAME}」离线桌面版。$\\r$\\n$\\r$\\n• 无需联网，双击桌面图标即可直接打开运行$\\r$\\n• 自动创建桌面快捷方式与开始菜单入口$\\r$\\n• 支持通过系统控制面板随时干净卸载$\\r$\\n$\\r$\\n点击「下一步」继续安装。"',
    '!define MUI_FINISHPAGE_TITLE "安装已完成"',
    '!define MUI_FINISHPAGE_RUN',
    '!define MUI_FINISHPAGE_RUN_TEXT "立即启动 ${APP_NAME}"',
    '!define MUI_FINISHPAGE_RUN_FUNCTION "LaunchApp"',
    '',
    '!insertmacro MUI_PAGE_WELCOME',
    '!insertmacro MUI_PAGE_DIRECTORY',
    '!insertmacro MUI_PAGE_INSTFILES',
    '!insertmacro MUI_PAGE_FINISH',
    '',
    '!insertmacro MUI_UNPAGE_CONFIRM',
    '!insertmacro MUI_UNPAGE_INSTFILES',
    '',
    '!insertmacro MUI_LANGUAGE "SimpChinese"',
    '',
    'Function LaunchApp',
    '  ExecShell "open" "$INSTDIR\\app\\index.html"',
    'FunctionEnd',
    '',
    'Section "主程序" SecMain',
    '  SectionIn RO',
    '  SetOutPath "$INSTDIR"',
    '  File "Start-RobotLab.bat"',
    '  File "README-使用说明.txt"',
    '  SetOutPath "$INSTDIR\\app"',
    '  File "app\\index.html"',
    '',
    '  SetOutPath "$INSTDIR"',
    '  WriteUninstaller "$INSTDIR\\Uninstall.exe"',
    '',
    '  ; Desktop & Start Menu Shortcuts (direct ShellExecute target -> 100% reliable on all Windows PCs)',
    '  CreateShortcut "$DESKTOP\\${APP_NAME}.lnk" "$INSTDIR\\app\\index.html"',
    '  CreateDirectory "$SMPROGRAMS\\${APP_NAME}"',
    '  CreateShortcut "$SMPROGRAMS\\${APP_NAME}\\${APP_NAME}.lnk" "$INSTDIR\\app\\index.html"',
    '  CreateShortcut "$SMPROGRAMS\\${APP_NAME}\\${APP_NAME} (独立窗口模式).lnk" "$INSTDIR\\Start-RobotLab.bat"',
    '  CreateShortcut "$SMPROGRAMS\\${APP_NAME}\\卸载 ${APP_NAME}.lnk" "$INSTDIR\\Uninstall.exe"',
    '',
    '  ; Register in Windows Installed Apps (Add/Remove Programs)',
    '  WriteRegStr HKCU "Software\\RobotLabDesktop" "InstallDir" "$INSTDIR"',
    '  WriteRegStr HKCU "${UNINST_KEY}" "DisplayName" "${APP_NAME}"',
    '  WriteRegStr HKCU "${UNINST_KEY}" "DisplayVersion" "${APP_VERSION}"',
    '  WriteRegStr HKCU "${UNINST_KEY}" "Publisher" "工业机器人虚拟实验教学平台"',
    '  WriteRegStr HKCU "${UNINST_KEY}" "InstallLocation" "$INSTDIR"',
    '  WriteRegStr HKCU "${UNINST_KEY}" "UninstallString" \'"$INSTDIR\\Uninstall.exe"\'',
    '  WriteRegDWORD HKCU "${UNINST_KEY}" "NoModify" 1',
    '  WriteRegDWORD HKCU "${UNINST_KEY}" "NoRepair" 1',
    '  WriteRegDWORD HKCU "${UNINST_KEY}" "EstimatedSize" 8200',
    'SectionEnd',
    '',
    'Section "Uninstall"',
    '  Delete "$INSTDIR\\app\\index.html"',
    '  RMDir "$INSTDIR\\app"',
    '  Delete "$INSTDIR\\RobotLab.exe"',
    '  Delete "$INSTDIR\\Start-RobotLab.bat"',
    '  Delete "$INSTDIR\\README-使用说明.txt"',
    '  Delete "$INSTDIR\\Uninstall.exe"',
    '  RMDir "$INSTDIR"',
    '',
    '  Delete "$DESKTOP\\${APP_NAME}.lnk"',
    '  Delete "$SMPROGRAMS\\${APP_NAME}\\${APP_NAME}.lnk"',
    '  Delete "$SMPROGRAMS\\${APP_NAME}\\${APP_NAME} (独立窗口模式).lnk"',
    '  Delete "$SMPROGRAMS\\${APP_NAME}\\卸载 ${APP_NAME}.lnk"',
    '  RMDir "$SMPROGRAMS\\${APP_NAME}"',
    '',
    '  DeleteRegKey HKCU "${UNINST_KEY}"',
    '  DeleteRegKey HKCU "Software\\RobotLabDesktop"',
    'SectionEnd',
    '',
  ].join('\r\n');

  const setupNsiPath = path.join(nsisBuildDir, 'setup.nsi');
  fs.writeFileSync(setupNsiPath, Buffer.from('\uFEFF' + setupNsi, 'utf-8'));

  execFileSync(nsisInfo.makensisPath, ['-V2', setupNsiPath], {
    cwd: nsisBuildDir,
    env: { ...process.env, NSISDIR: nsisInfo.nsisRoot },
    stdio: 'inherit',
  });

  // Verify PE32 MZ header
  const setupBuf = fs.readFileSync(setupExeOut);
  if (setupBuf.length < 100 * 1024 || setupBuf[0] !== 0x4d || setupBuf[1] !== 0x5a) {
    throw new Error('Generated Windows Setup EXE failed PE32 MZ header check.');
  }
  console.log(
    `[Windows Setup EXE] Created & verified: ${setupExeOut} (${(setupBuf.length / 1024 / 1024).toFixed(2)} MB)`
  );
} else {
  console.warn('Warning: NSIS makensis not found in cache, skipping Windows Setup EXE generation.');
}

// 4. Create Windows Desktop Portable ZIP package
console.log('3. Packaging Windows Desktop Portable ZIP...');
const zip = new AdmZip();

zip.addFile('app/index.html', offlineHtmlBuffer);
zip.addFile('Start-RobotLab.bat', Buffer.from(launcherBat, 'utf-8'));

const createShortcutVbs = [
  'Set WshShell = CreateObject("WScript.Shell")',
  'Set fso = CreateObject("Scripting.FileSystemObject")',
  'strDesktop = WshShell.SpecialFolders("Desktop")',
  'strCurDir = fso.GetParentFolderName(WScript.ScriptFullName)',
  'Set oShellLink = WshShell.CreateShortcut(strDesktop & "\\RobotLab-Desktop.lnk")',
  'oShellLink.TargetPath = strCurDir & "\\app\\index.html"',
  'oShellLink.WorkingDirectory = strCurDir & "\\app"',
  'oShellLink.Description = "Industrial Robot Virtual Lab"',
  'oShellLink.Save',
  'MsgBox "Desktop shortcut created successfully! (RobotLab-Desktop)", 64, "Robot Lab"',
  '',
].join('\r\n');
zip.addFile('Create-Desktop-Shortcut.vbs', Buffer.from(createShortcutVbs, 'utf-8'));
zip.addFile('README-使用说明.txt', Buffer.from('\uFEFF' + readmeText, 'utf-8'));

const zipPath = path.join(downloadsDir, 'robot-lab-windows-portable.zip');
zip.writeZip(zipPath);

const verifyZip = new AdmZip(zipPath);
const entries = verifyZip.getEntries();
const stat = fs.statSync(zipPath);
if (stat.size < 100 * 1024 || entries.length < 4) {
  throw new Error('Generated ZIP failed integrity check.');
}

// Clean up temporary build folders
fs.rmSync(offlineDistDir, { recursive: true, force: true });
fs.rmSync(nsisBuildDir, { recursive: true, force: true });

console.log(
  `[Portable ZIP] Created & verified: ${zipPath} (${(stat.size / 1024 / 1024).toFixed(2)} MB, ${entries.length} entries)`
);
