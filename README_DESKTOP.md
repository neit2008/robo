# 工业机器人虚拟实验平台 - 桌面端 (.exe) 打包与运行指南

本平台支持两种极为便捷的桌面端使用模式：

---

## 模式一：一键安装桌面应用（免下载打包，推荐教师与学生电脑使用）
1. 使用 Chrome 或 Edge 浏览器打开本系统网页版；
2. 点击浏览器地址栏右侧的 **“安装应用”** 图标（或右上角菜单 `...` -> **“应用”** -> **“将此站点作为应用安装”**）；
3. 即可直接生成桌面图标，并以独立的本地原生桌面窗口运行（支持离线缓存、硬件加速、F11全屏实验）。

---

## 模式二：生成独立 Windows 桌面端 EXE 可执行文件 (Electron)

### 方式 A：双击自动打包（Windows 环境）
直接双击运行项目根目录下的脚本：
```cmd
scripts\package-windows-exe.bat
```
脚本会自动完成依赖安装、Vite 构建与 Windows 64位 EXE 绿色便携包输出。

### 方式 B：命令行手动打包
1. 确保已安装 Node.js (推荐 v18+ 或 v20+)：
   ```bash
   npm install
   ```
2. 构建并生成 Windows 绿色便携版 EXE（无需安装，单文件即点即用）：
   ```bash
   npm run build:exe
   ```
   打包完成后，EXE 输出在 `dist_electron/` 目录下：
   - `智能制造学院-工业机器人虚拟实验平台.exe` (Portable 独立版)

3. 如需生成标准 Windows 安装向导 (Setup.exe 安装包)：
   ```bash
   npm run build:installer
   ```
   输出在 `dist_electron/` 目录下：
   - `智能制造学院-工业机器人虚拟实验平台-Setup.exe` (NSIS 安装包)

4. 本地桌面开发调试：
   ```bash
   npm run dev
   # 另开一个终端：
   npm run electron:dev
   ```

---
**机构认证**：智能制造学院实验中心  
**指导教师**：周利华 熊诗琪
