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
  HardDrive,
  AlertTriangle,
  Loader2,
} from 'lucide-react';

interface DesktopDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type DownloadKey = 'exe' | 'zip' | 'html' | null;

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
    format: 'exe' | 'zip' | 'html'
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
      if (format === 'exe') {
        // Verify PE32 Windows executable MZ magic header (0x4D 0x5A)
        if (bytes[0] !== 0x4d || bytes[1] !== 0x5a) {
          throw new Error('Windows 安装程序文件头校验失败，请刷新页面后重试');
        }
      } else if (format === 'zip') {
        // Verify PK zip magic header (0x50 0x4B)
        if (bytes[0] !== 0x50 || bytes[1] !== 0x4b) {
          throw new Error('压缩包头校验失败，请刷新页面后重试下载');
        }
      }

      const mimeType =
        format === 'exe'
          ? 'application/vnd.microsoft.portable-executable'
          : format === 'zip'
          ? 'application/zip'
          : 'text/html;charset=utf-8';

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
                <h3 className="font-bold text-lg text-white">Windows 桌面系统安装包下载</h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-400/30">
                  标准 .EXE 安装向导 · 100% 离线可用
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                支持双击运行标准 Windows 安装程序，自动创建桌面快捷方式、开始菜单及系统卸载项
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
          {/* 模式一：标准 Windows 系统安装包 (.exe) - 首选推荐 */}
          <div className="rounded-xl border-2 border-blue-600 bg-blue-50/50 p-5 relative overflow-hidden">
            <div className="absolute top-0 right-0 bg-blue-600 text-white text-[10px] font-bold px-3 py-1 rounded-bl-lg flex items-center gap-1 shadow-sm">
              <Sparkles className="w-3 h-3" />
              <span>官方推荐 · 标准 Windows 安装程序</span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-9 h-9 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold shadow-sm">
                    <HardDrive className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-base">
                      Windows 系统标准安装包 (.exe)
                    </h4>
                    <span className="text-[11px] text-blue-700 font-medium">
                      适用 Windows 10 / 11 · 中文安装向导 · 无需管理员权限即可一键安装
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed max-w-xl">
                  标准 NSIS 中文安装向导，可自定义安装路径，自动创建<strong>桌面图标</strong>、<strong>开始菜单快捷方式</strong>与<strong>控制面板卸载项</strong>，内置独立无框窗口启动器，100% 离线运行。
                </p>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-1">
                  <span className="flex items-center gap-1 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 体积小巧 (~4.2 MB 秒级下载)
                  </span>
                  <span className="flex items-center gap-1 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> 支持系统一键干净卸载
                  </span>
                  <span className="flex items-center gap-1 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" /> PE 文件头实时校验
                  </span>
                </div>
              </div>

              <div className="shrink-0 flex flex-col gap-2">
                <button
                  type="button"
                  disabled={downloading !== null || isLocalFileMode}
                  onClick={() =>
                    triggerVerifiedDownload(
                      'exe',
                      './downloads/robot-lab-windows-setup.exe',
                      '工业机器人虚拟实验平台-Windows安装包-v1.0.1.exe',
                      'exe'
                    )
                  }
                  className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold text-sm shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer text-center"
                >
                  {downloading === 'exe' ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>校验并下载中...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4" />
                      <span>下载 Windows 安装包 (.exe)</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* 安装指引 */}
            <div className="mt-4 pt-3.5 border-t border-blue-200/80 bg-white/80 rounded-lg p-3 text-xs text-slate-700 space-y-1">
              <div className="font-bold text-slate-800">Windows 安装步骤：</div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-1.5 text-[11px]">
                <div className="bg-blue-100/60 p-2 rounded border border-blue-200">
                  <span className="font-bold text-blue-900 block">第一步：双击安装程序</span>
                  <span className="text-slate-600">若弹出 SmartScreen 提示，点「更多信息 → 仍要运行」</span>
                </div>
                <div className="bg-blue-100/60 p-2 rounded border border-blue-200">
                  <span className="font-bold text-blue-900 block">第二步：选择目录安装</span>
                  <span className="text-slate-600">默认安装至当前用户目录，机房普通账号也可安装</span>
                </div>
                <div className="bg-blue-100/60 p-2 rounded border border-blue-200">
                  <span className="font-bold text-blue-900 block">第三步：点击桌面图标启动</span>
                  <span className="text-slate-600">完成后勾选立即启动，或随时双击桌面图标运行</span>
                </div>
              </div>
            </div>
          </div>

          {/* 模式二：Windows 桌面绿色便携版 (.zip) */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 hover:border-slate-300 transition">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-slate-800 text-white flex items-center justify-center font-bold">
                    <FolderArchive className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      Windows 绿色免安装便携版 (.zip)
                    </h4>
                    <span className="text-[10px] text-slate-600 font-medium">
                      适合 U 盘拷贝携带 · 解压即开，不写入系统注册表
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  右键全部解压后，直接双击 <code className="bg-white px-1 py-0.5 rounded border border-slate-200 font-mono text-slate-800">Start-RobotLab.bat</code> 或 <code className="bg-white px-1 py-0.5 rounded border border-slate-200 font-mono text-slate-800">app\index.html</code> 即可离线打开。
                </p>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  disabled={downloading !== null || isLocalFileMode}
                  onClick={() =>
                    triggerVerifiedDownload(
                      'zip',
                      './downloads/robot-lab-windows-portable.zip',
                      '工业机器人虚拟实验平台-Windows绿色便携版.zip',
                      'zip'
                    )
                  }
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 disabled:bg-slate-400 text-white font-bold text-xs shadow-sm hover:shadow transition flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
                >
                  {downloading === 'zip' ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>正在下载...</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5" />
                      <span>下载绿色版 ZIP</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* 模式三：单文件离线免解压桌面版 (.html) */}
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
                      下载即为一个完整程序文件 · 无需安装与解压 · Windows / macOS 通用
                    </span>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  将全部三维仿真、示教编程、安全考核、思政图文与 PDF 报告导出引擎打包为单个文件，直接放到桌面双击即可离线打开。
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
                      'html'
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

          {/* 模式四：浏览器应用模式 */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 hover:border-slate-300 transition">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center font-bold">
                    <Monitor className="w-3.5 h-3.5" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    一键固定为桌面独立应用 (浏览器应用模式)
                  </h4>
                </div>
                <p className="text-xs text-slate-600">
                  无需下载文件，通过 Edge / Chrome 直接将当前网页固定为独立桌面窗口与任务栏图标。
                </p>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={handleInstallPWA}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm hover:shadow transition flex items-center justify-center gap-2 cursor-pointer w-full sm:w-auto"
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
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-100 border-t border-slate-200 px-6 py-3.5 flex items-center justify-between shrink-0">
          <div className="text-[11px] text-slate-500 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>离线桌面包与 Windows 安装程序完整性实时校验</span>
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
