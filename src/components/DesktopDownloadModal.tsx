import React, { useState, useEffect } from 'react';
import { 
  X, 
  Download, 
  Monitor, 
  Laptop, 
  CheckCircle2, 
  HardDrive, 
  Sparkles, 
  ExternalLink, 
  FileCode, 
  ArrowRight,
  ShieldCheck,
  Zap,
  FolderArchive,
  Terminal
} from 'lucide-react';

interface DesktopDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function DesktopDownloadModal({ isOpen, onClose }: DesktopDownloadModalProps) {
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    const handleBeforeInstall = (e: any) => {
      e.preventDefault();
      setInstallPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  if (!isOpen) return null;

  const handleInstallPWA = async () => {
    if (installPrompt) {
      installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setInstallPrompt(null);
    } else {
      alert('请在浏览器右上角（或地址栏右侧）点击「安装应用」图标，即可一键将本系统固定为 Windows 桌面独立客户端！');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-900 text-white px-6 py-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-400/40 text-blue-300 flex items-center justify-center shadow-inner">
              <Laptop className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-lg text-white">打包下载到 Windows 桌面</h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-400/30">
                  绿色免安装 · 离线可用
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                支持直接下载本地运行包、一键创建桌面独立图标或运行完整独立版
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* 模式一：极速免安装绿色便携版（最推荐） */}
          <div className="rounded-xl border-2 border-blue-500 bg-blue-50/40 p-5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg flex items-center gap-1 shadow-sm">
              <Sparkles className="w-3 h-3" />
              <span>教师与学生实训推荐 · 秒级下载</span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
                    <FolderArchive className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-base">
                    Windows 桌面极速便携版 (.zip)
                  </h4>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
                  解压到桌面或任意文件夹后，直接双击运行脚本即可启动独立的纯净大屏窗口，自带<strong>「一键生成桌面快捷方式」</strong>功能。
                </p>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-1">
                  <span className="flex items-center gap-1 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 纯净绿色免安装
                  </span>
                  <span className="flex items-center gap-1 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 100% 离线脱网可用
                  </span>
                  <span className="bg-slate-200 text-slate-700 px-2 py-0.5 rounded text-[10px] font-mono">
                    体积: ~570 KB (秒下载)
                  </span>
                </div>
              </div>

              <div className="shrink-0 flex flex-col gap-2">
                <a
                  href="/downloads/工业机器人虚拟实验平台-Windows桌面极速便携版.zip"
                  download="工业机器人虚拟实验平台-Windows桌面极速便携版.zip"
                  className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer text-center"
                >
                  <Download className="w-4 h-4" />
                  <span>立即下载 ZIP 到桌面</span>
                </a>
              </div>
            </div>

            {/* 解压运行步骤 */}
            <div className="mt-4 pt-3.5 border-t border-blue-200/80 bg-white/70 rounded-lg p-3 text-xs text-slate-700 space-y-1">
              <div className="font-bold text-slate-800 flex items-center gap-1">
                <span>📋 解压与使用流程：</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-1.5 text-[11px]">
                <div className="bg-blue-100/60 p-2 rounded border border-blue-200">
                  <span className="font-bold text-blue-900 block">第一步：下载并解压</span>
                  <span className="text-slate-600">下载后解压到电脑桌面或 D 盘</span>
                </div>
                <div className="bg-blue-100/60 p-2 rounded border border-blue-200">
                  <span className="font-bold text-blue-900 block">第二步：双击启动</span>
                  <span className="text-slate-600">双击「【双击运行】工业机器人实验平台.bat」</span>
                </div>
                <div className="bg-blue-100/60 p-2 rounded border border-blue-200">
                  <span className="font-bold text-blue-900 block">第三步：桌面图标</span>
                  <span className="text-slate-600">双击 VBS 脚本可自动在桌面生成专属图标</span>
                </div>
              </div>
            </div>
          </div>

          {/* 模式二：安装为独立桌面 App（免下载，秒生成） */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 hover:border-slate-300 transition">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
                    <Monitor className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      一键安装为 Windows 桌面原生应用 (PWA 模式)
                    </h4>
                    <span className="text-[10px] text-emerald-600 font-medium">免下载压缩包 · 0 秒等待 · 自动在桌面生成独立客户端</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  通过 Microsoft Edge 或 Google Chrome 的原生应用能力，一键把本系统固定到 Windows 桌面或任务栏，拥有独立全屏窗口与专属图标。
                </p>
              </div>

              <div className="shrink-0">
                <button
                  onClick={handleInstallPWA}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm hover:shadow transition flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isInstalled ? '已安装在桌面' : '一键生成桌面应用'}</span>
                </button>
              </div>
            </div>

            {/* Edge/Chrome 操作指引 */}
            <div className="mt-3.5 pt-3 border-t border-slate-200 text-[11px] text-slate-500 flex flex-wrap items-center gap-4">
              <span>💡 <strong>手动安装方式</strong>：在当前 Edge/Chrome 地址栏右侧点击 <strong>[安装应用]</strong> 图标，或按 <strong>Alt+F → 应用 → 将此站点作为应用安装</strong> 即可。</span>
            </div>
          </div>

          {/* 模式三：完整 EXE 独立运行包 (内置 Chromium 运行核心) */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 hover:border-slate-300 transition">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">
                    <HardDrive className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      Windows 完整 EXE 独立绿色版 (.tar.gz / 168 MB)
                    </h4>
                    <span className="text-[10px] text-indigo-600 font-medium">含完整 Electron 运行时 · 拥有「智能制造学院-工业机器人虚拟实验平台.exe」</span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  包含独立 64 位 Windows 可执行程序与全部运行库，完全脱离外部任何浏览器，双击 exe 文件即可独立运行。
                </p>
              </div>

              <div className="shrink-0">
                <a
                  href="/downloads/工业机器人虚拟实验平台-Windows完整EXE独立绿色版.tar.gz"
                  download="工业机器人虚拟实验平台-Windows完整EXE独立绿色版.tar.gz"
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-sm hover:shadow transition flex items-center justify-center gap-2 cursor-pointer text-center"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>下载完整 EXE 运行包</span>
                </a>
              </div>
            </div>
          </div>

          {/* 开发者与实验室管理员：本地重新打包脚本 */}
          <div className="bg-slate-900 text-slate-300 rounded-xl p-4 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white font-bold">
                <Terminal className="w-4 h-4 text-blue-400" />
                <span>实验室管理员 / 本地一键打包 EXE 脚本说明</span>
              </div>
              <span className="text-[10px] text-slate-400">scripts/package-windows-exe.bat</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              若在 Windows 电脑上拉取了项目工程，直接双击运行根目录下的 <code className="bg-slate-800 text-blue-300 px-1 py-0.5 rounded font-mono">scripts/package-windows-exe.bat</code>，脚本将自动检测 Node 环境并打包出单文件 EXE 安装包。
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-100 border-t border-slate-200 px-6 py-3.5 flex items-center justify-between shrink-0">
          <div className="text-[11px] text-slate-500 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>智能制造学院实验中心 · 真实准入考核与示教控制系统</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs transition cursor-pointer"
          >
            关闭窗口
          </button>
        </div>
      </div>
    </div>
  );
}
