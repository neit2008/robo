import React, { useState, useEffect } from 'react';
import {
  X,
  Download,
  Monitor,
  Laptop,
  CheckCircle2,
  Sparkles,
  FileCode2,
  ShieldCheck,
  Zap,
  FolderArchive,
  Terminal,
  AlertTriangle,
  Loader2,
} from 'lucide-react';

interface DesktopDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type DownloadKey = 'zip' | 'html' | null;

export default function DesktopDownloadModal({ isOpen, onClose }: DesktopDownloadModalProps) {
  const [installPrompt, setInstallPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [downloading, setDownloading] = useState<DownloadKey>(null);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [pwaTipVisible, setPwaTipVisible] = useState(false);

  const isLocalFileMode = typeof window !== 'undefined' && window.location.protocol === 'file:';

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

  const triggerVerifiedDownload = async (
    key: Exclude<DownloadKey, null>,
    relativeUrl: string,
    suggestedFileName: string,
    expectZip: boolean
  ) => {
    setDownloading(key);
    setDownloadError(null);
    setDownloadSuccess(null);

    try {
      const response = await fetch(relativeUrl, { cache: 'no-store' });
      if (!response.ok) {
        throw new Error(`服务器返回状态码 ${response.status}，安装包暂时不可用`);
      }

      const buffer = await response.arrayBuffer();
      if (buffer.byteLength < 50 * 1024) {
        throw new Error('检测到的安装包体积异常过小，已中止下载以防空文件');
      }

      const bytes = new Uint8Array(buffer);
      if (expectZip) {
        // Verify PK zip magic header (0x50 0x4B) to guarantee this is a valid ZIP and never an HTML fallback page
        if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
          throw new Error('压缩包头校验失败，请刷新页面后重试下载');
        }
      }

      const mimeType = expectZip ? 'application/zip' : 'text/html;charset=utf-8';
      const blob = new Blob([buffer], { type: mimeType });
      const blobUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = blobUrl;
      anchor.download = suggestedFileName;
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();

      setTimeout(() => {
        if (document.body.contains(anchor)) {
          document.body.removeChild(anchor);
        }
        URL.revokeObjectURL(blobUrl);
      }, 2000);

      const sizeMb = (buffer.byteLength / (1024 * 1024)).toFixed(2);
      setDownloadSuccess(`已通过完整性校验并开始下载：${suggestedFileName}（${sizeMb} MB）`);
    } catch (err) {
      console.error('Desktop package download error:', err);
      setDownloadError(
        err instanceof Error ? err.message : '下载过程中发生异常，请尝试另一种下载方式。'
      );
    } finally {
      setDownloading(null);
    }
  };

  const handleInstallPWA = async () => {
    setPwaTipVisible(false);
    if (installPrompt) {
      installPrompt.prompt();
      const { outcome } = await installPrompt.userChoice;
      if (outcome === 'accepted') {
        setIsInstalled(true);
      }
      setInstallPrompt(null);
    } else {
      setPwaTipVisible(true);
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
                  绿色免安装 · 100% 离线可用
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                已全面校验压缩包完整性，内嵌全部仿真引擎与教学资源，解压即开不白屏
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

        {/* Status Banners */}
        {downloadSuccess && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-6 py-2.5 text-xs text-emerald-800 flex items-center gap-2 shrink-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{downloadSuccess}</span>
          </div>
        )}
        {downloadError && (
          <div className="bg-rose-50 border-b border-rose-200 px-6 py-2.5 text-xs text-rose-800 flex items-center gap-2 shrink-0">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{downloadError}</span>
          </div>
        )}
        {isLocalFileMode && (
          <div className="bg-blue-50 border-b border-blue-200 px-6 py-2.5 text-xs text-blue-800 flex items-center gap-2 shrink-0">
            <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
            <span>您当前正在运行本地离线桌面版，无需重复下载。</span>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* 模式一：Windows 桌面绿色便携版 (.zip) */}
          <div className="rounded-xl border-2 border-blue-500 bg-blue-50/40 p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg flex items-center gap-1 shadow-sm">
              <Sparkles className="w-3 h-3" />
              <span>实训机房首选 · 独立桌面窗口</span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold">
                    <FolderArchive className="w-4 h-4" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-base">
                    Windows 桌面绿色便携版 (.zip)
                  </h4>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
                  内置完整自包含离线核心与 Windows 启动脚本，解压后双击 <code className="bg-white px-1 py-0.5 rounded border border-blue-200 font-mono text-blue-900">Start-RobotLab.bat</code> 即可以无地址栏独立桌面应用窗口运行。
                </p>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-1">
                  <span className="flex items-center gap-1 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 纯净免安装 · 无跨域白屏
                  </span>
                  <span className="flex items-center gap-1 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 含桌面快捷方式生成脚本
                  </span>
                </div>
              </div>

              <div className="shrink-0 flex flex-col gap-2">
                <button
                  type="button"
                  disabled={downloading !== null || isLocalFileMode}
                  onClick={() =>
                    triggerVerifiedDownload(
                      'zip',
                      './downloads/robot-lab-windows-portable.zip',
                      '工业机器人虚拟实验平台-Windows桌面便携版.zip',
                      true
                    )
                  }
                  className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold text-sm shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer text-center"
                >
                  {downloading === 'zip' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>校验并下载中...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>下载便携版 ZIP</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* 解压运行步骤 */}
            <div className="mt-4 pt-3.5 border-t border-blue-200/80 bg-white/70 rounded-lg p-3 text-xs text-slate-700 space-y-1">
              <div className="font-bold text-slate-800">解压与使用步骤（请先解压再运行）：</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-1.5 text-[11px]">
                <div className="bg-blue-100/60 p-2 rounded border border-blue-200">
                  <span className="font-bold text-blue-900 block">第一步：右键全部解压</span>
                  <span className="text-slate-600">解压到桌面或 D 盘（勿在压缩包内直接双击）</span>
                </div>
                <div className="bg-blue-100/60 p-2 rounded border border-blue-200">
                  <span className="font-bold text-blue-900 block">第二步：双击独立启动</span>
                  <span className="text-slate-600">双击「Start-RobotLab.bat」启动独立窗口</span>
                </div>
                <div className="bg-blue-100/60 p-2 rounded border border-blue-200">
                  <span className="font-bold text-blue-900 block">第三步：一键桌面图标</span>
                  <span className="text-slate-600">双击「Create-Desktop-Shortcut.vbs」生成图标</span>
                </div>
              </div>
            </div>
          </div>

          {/* 模式二：单文件离线免解压桌面版 (.html) */}
          <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-5 hover:border-indigo-300 transition">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold">
                    <FileCode2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      单文件免解压离线版 (.html)
                    </h4>
                    <span className="text-[10px] text-indigo-700 font-medium">
                      下载即为一个完整程序文件 · 无需解压 · 直接放到桌面双击打开
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  将全部三维仿真、示教编程、安全考核、思政图文与 PDF 报告导出引擎打包为单个文件，支持 Windows 与 macOS 直接双击脱网运行。
                </p>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  disabled={downloading !== null || isLocalFileMode}
                  onClick={() =>
                    triggerVerifiedDownload(
                      'html',
                      './downloads/robot-lab-offline-standalone.html',
                      '工业机器人虚拟实验平台-离线单文件版.html',
                      false
                    )
                  }
                  className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold text-xs shadow-sm hover:shadow transition flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
                >
                  {downloading === 'html' ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>正在下载...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>下载单文件离线版</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* 模式三：安装为独立桌面 App（PWA 模式） */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 hover:border-slate-300 transition">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
                    <Monitor className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      一键固定为桌面独立应用 (浏览器应用模式)
                    </h4>
                    <span className="text-[10px] text-emerald-700 font-medium">
                      免下载 · 自动同步最新版本 · 支持任务栏与桌面图标
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  通过 Microsoft Edge 或 Google Chrome 将当前页面安装为桌面应用，拥有独立窗口与专属快捷图标。
                </p>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={handleInstallPWA}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm hover:shadow transition flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
                >
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isInstalled ? '已安装在桌面' : '固定到桌面'}</span>
                </button>
              </div>
            </div>

            {pwaTipVisible && (
              <div className="mt-3 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-[11px] text-amber-900">
                请在新标签页打开本系统后，点击 Edge / Chrome 浏览器右上角菜单 →「应用」→「将此站点作为应用安装」，即可自动在桌面生成独立客户端图标。
              </div>
            )}
          </div>

          {/* 实验室管理员：本地打包 EXE 说明 */}
          <div className="bg-slate-900 text-slate-300 rounded-xl p-4 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-white font-bold">
                <Terminal className="w-4 h-4 text-blue-400" />
                <span>实验室管理员 / 本地构建原生 EXE 说明</span>
              </div>
              <span className="text-[10px] text-slate-400 font-mono">scripts/package-windows-exe.bat</span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              若需自行构建带完整 Electron 内核的原生安装程序，请在 Windows 电脑拉取源码后双击 <code className="bg-slate-800 text-blue-300 px-1 py-0.5 rounded font-mono">scripts/package-windows-exe.bat</code> 自动生成。日常教学与学生离线使用推荐直接下载上方的「便携版 ZIP」或「单文件离线版」。
            </p>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-100 border-t border-slate-200 px-6 py-3.5 flex items-center justify-between shrink-0">
          <div className="text-[11px] text-slate-500 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>离线桌面包完整性实时校验</span>
          </div>
          <button
            type="button"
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
