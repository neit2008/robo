@echo off
chcp 65001 >nul
echo ======================================================
echo    智能制造学院实验中心 - 工业机器人虚拟实验平台
echo            Windows 桌面端 EXE 自动打包脚本
echo ======================================================
echo.

echo 1. 正在检查 Node.js 环境...
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未检测到 Node.js，请先安装 Node.js (v18 或更高版本): https://nodejs.org
    pause
    exit /b 1
)

echo 2. 正在安装依赖...
call npm install

echo 3. 正在执行编译构建...
call npm run build

echo 4. 正在生成 Windows 独立便携版 EXE (Portable)...
call npm run build:exe

echo.
echo ======================================================
echo 打包完成！生成文件位于 dist_electron 目录下：
echo - 智能制造学院-工业机器人虚拟实验平台.exe (绿色便携版，直接双击运行)
echo ======================================================
pause
