import React, { useState, useRef } from 'react';
import { 
  FileDown, 
  Printer, 
  Copy, 
  Check, 
  X, 
  FileText, 
  Cpu, 
  Layers, 
  Sparkles, 
  ShieldCheck, 
  Activity, 
  Compass, 
  SlidersHorizontal,
  BookmarkCheck,
  Calendar,
  User,
  Hash,
  Download,
  AlertTriangle
} from 'lucide-react';
import { exportElementToPdf } from '../utils/exportPdf';
import { DHParam } from './RobotArmSimulator';
import {
  INSTRUCTOR_OPTIONS,
  InstructorName,
  normalizeInstructor,
  getStoredStudent,
  saveStoredStudent
} from '../types/student';

export interface KinematicsReportData {
  robotModel: string;
  presetName: string;
  dhParams: [DHParam, DHParam, DHParam];
  jointAngles: { theta0: number; theta1: number; theta2: number };
  tcp: {
    x: number;
    y: number;
    z: number;
    roll: number;
    pitch: number;
    yaw: number;
  };
  T3: number[][];
  jacobian: {
    matrix: number[][];
    det: number;
    manipulability: number;
    manipulabilityPercent: number;
    status: 'normal' | 'warning' | 'singular';
    statusLabel: string;
    singularityType: string;
    lostDofDescription: string;
    physicalExplanation: string;
  };
  maxReach: number;
  trajectoryPoints?: { x: number; y: number; z: number }[];
  pathLength?: number;
}

interface RobotKinematicsReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: KinematicsReportData;
  initialStudentName?: string;
  initialStudentId?: string;
  initialLabGroup?: string;
  initialInstructor?: InstructorName;
  onInstructorChange?: (instructor: InstructorName) => void;
}

export const RobotKinematicsReportModal: React.FC<RobotKinematicsReportModalProps> = ({
  isOpen,
  onClose,
  data,
  initialStudentName = '张明',
  initialStudentId = '2024080101',
  initialLabGroup = 'FANUC-A01工位',
  initialInstructor = '施超',
  onInstructorChange
}) => {
  const [studentName, setStudentName] = useState(initialStudentName);
  const [studentId, setStudentId] = useState(initialStudentId);
  const [labGroup, setLabGroup] = useState(initialLabGroup);
  const [instructor, setInstructor] = useState<InstructorName>(normalizeInstructor(initialInstructor));

  React.useEffect(() => {
    if (initialStudentName) setStudentName(initialStudentName);
    if (initialStudentId) setStudentId(initialStudentId);
    if (initialLabGroup) setLabGroup(initialLabGroup);
    setInstructor(normalizeInstructor(initialInstructor));
  }, [initialStudentName, initialStudentId, initialLabGroup, initialInstructor, isOpen]);

  const handleSelectInstructor = (name: InstructorName) => {
    setInstructor(name);
    if (onInstructorChange) {
      onInstructorChange(name);
    } else {
      const current = getStoredStudent();
      saveStoredStudent({ ...current, instructor: name });
    }
  };
  const [notes, setNotes] = useState('已完成 D-H 参数标定、正向运动学末端位置解算与雅可比矩阵可操纵度验证，数据符合紧凑型短臂理论工作包络范围。');
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const reportRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const reportDate = new Date().toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const reportTime = new Date().toLocaleTimeString('zh-CN', { hour12: false });
  const reportId = `RPT-LRM4S-${Date.now().toString().slice(-8)}`;

  // Generate & Download PDF using html2canvas-pro + jsPDF
  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    setExportError(null);

    try {
      const fileName = `三自由度机械臂运动学分析报告_${studentName}_${studentId}.pdf`;
      await exportElementToPdf(reportRef.current, fileName, 10);
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3500);
    } catch (err) {
      console.error('PDF generation failed:', err);
      setExportError('直接导出 PDF 遇到浏览器限制，请点击「系统打印」并选择“另存为 PDF”。');
    } finally {
      setIsExporting(false);
    }
  };

  // Browser Print option (Hidden iframe to avoid window.open/alerts)
  const handleBrowserPrint = () => {
    if (!reportRef.current) return;

    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) return;

    doc.open();
    doc.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>工业机器人运动学计算实验报告 - ${data.robotModel}</title>
          <meta charset="utf-8" />
          <style>
            @page { size: A4 portrait; margin: 10mm; }
            body { 
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif; 
              color: #0f172a; 
              margin: 0; 
              padding: 0; 
              background: #fff;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #cbd5e1; padding: 6px 10px; font-size: 11px; text-align: left; }
            th { background-color: #f1f5f9; font-weight: bold; }
            .matrix-cell { font-family: monospace; text-align: center; }
          </style>
          <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/tailwindcss@2.2.19/dist/tailwind.min.css">
        </head>
        <body class="p-4">
          ${reportRef.current.innerHTML}
        </body>
      </html>
    `);
    doc.close();

    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        document.body.removeChild(iframe);
      }, 1500);
    }, 600);
  };

  // Copy Markdown format report to clipboard
  const handleCopyMarkdown = () => {
    const md = `# 工业机器人运动学综合计算实验报告
**实验设备**: ${data.robotModel}
**报告编号**: ${reportId}
**生成时间**: ${reportDate} ${reportTime}
**学员信息**: ${studentName} (${studentId}) | 工位: ${labGroup} | 指导教师: ${instructor}

---
## 一、标准 D-H 参数模型表
| 连杆 i | 关节角 θ (deg) | 偏置 d (mm) | 杆长 a (mm) | 扭转角 α (deg) |
| :---: | :---: | :---: | :---: | :---: |
| Link 1 | ${data.dhParams[0].theta.toFixed(1)}° | ${data.dhParams[0].d} | ${data.dhParams[0].a} | ${data.dhParams[0].alpha}° |
| Link 2 | ${data.dhParams[1].theta.toFixed(1)}° | ${data.dhParams[1].d} | ${data.dhParams[1].a} | ${data.dhParams[1].alpha}° |
| Link 3 | ${data.dhParams[2].theta.toFixed(1)}° | ${data.dhParams[2].d} | ${data.dhParams[2].a} | ${data.dhParams[2].alpha}° |

---
## 二、关节角度配置与末端执行器 TCP 位姿
- **当前关节角**:
  - J0 (θ₀) = ${data.jointAngles.theta0.toFixed(2)}°
  - J1 (θ₁) = ${data.jointAngles.theta1.toFixed(2)}°
  - J2 (θ₂) = ${data.jointAngles.theta2.toFixed(2)}°
- **末端 TCP 笛卡尔坐标**:
  - X = ${data.tcp.x.toFixed(2)} mm
  - Y = ${data.tcp.y.toFixed(2)} mm
  - Z = ${data.tcp.z.toFixed(2)} mm
- **末端姿态 (RPY 欧拉角)**:
  - Roll  = ${data.tcp.roll.toFixed(2)}°
  - Pitch = ${data.tcp.pitch.toFixed(2)}°
  - Yaw   = ${data.tcp.yaw.toFixed(2)}°
- **最大工作包络半径**: R_max = ${data.maxReach} mm

---
## 三、雅可比矩阵与奇异位形诊断
- **雅可比行列式 det(J_v)**: ${data.jacobian.det.toFixed(2)}
- **吉川灵巧度指标 μ**: ${data.jacobian.manipulability.toFixed(2)} (${data.jacobian.manipulabilityPercent.toFixed(1)}%)
- **奇异诊断结论**: ${data.jacobian.statusLabel} (${data.jacobian.singularityType})
- **失控自由度**: ${data.jacobian.lostDofDescription}
- **动力学物理释义**: ${data.jacobian.physicalExplanation}

---
## 四、实验心得与教师评阅
${notes}
`;

    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white w-full max-w-5xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[94vh] animate-in fade-in zoom-in duration-200">
        
        {/* Modal Top Header */}
        <div className="px-5 py-3.5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center text-blue-400">
              <FileDown className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <span>机器人运动学计算实验报告导出</span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-500/20 text-blue-300 border border-blue-400/30">
                  PDF Export System
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">
                支持将 D-H 参数表、正运动学末端 TCP 位姿与雅可比矩阵计算结果一键导出为标准 PDF 实验报告
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar & Student Info Settings Bar */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          {/* Student Info Inputs */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-xs">
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[11px] text-slate-500">姓名:</span>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-20 font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 rounded px-1"
                placeholder="学生姓名"
              />
            </div>

            <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-xs">
              <Hash className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[11px] text-slate-500">学号:</span>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-28 font-mono font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 rounded px-1"
                placeholder="学号/工号"
              />
            </div>

            <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500">工位:</span>
              <input
                type="text"
                value={labGroup}
                onChange={(e) => setLabGroup(e.target.value)}
                className="w-28 font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500 rounded px-1"
                placeholder="工位/实验台"
              />
            </div>

            <div className="flex items-center gap-1 bg-white px-2 py-1 rounded-lg border border-slate-200 shadow-xs">
              <span className="text-[11px] text-slate-500 mr-0.5">指导教师:</span>
              {INSTRUCTOR_OPTIONS.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => handleSelectInstructor(name)}
                  className={`px-2 py-0.5 rounded text-[11px] font-bold transition cursor-pointer ${
                    instructor === name
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyMarkdown}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-medium transition cursor-pointer shadow-xs"
              title="复制 Markdown 纯文本报告"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
              <span>{copied ? '已复制文本' : '复制 Markdown'}</span>
            </button>

            <button
              onClick={handleBrowserPrint}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 font-medium transition cursor-pointer shadow-xs"
              title="调用系统打印机打印或另存为 PDF"
            >
              <Printer className="w-3.5 h-3.5 text-slate-600" />
              <span>系统打印</span>
            </button>

            <button
              onClick={handleExportPDF}
              disabled={isExporting}
              className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-bold transition cursor-pointer shadow-sm shadow-blue-500/20"
              title="一键生成并直接下载 PDF 格式实验报告"
            >
              {isExporting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>渲染生成中...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>导出 PDF 报告</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Success Banner */}
        {exportSuccess && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-5 py-2 text-xs text-emerald-800 flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>PDF 实验报告已成功生成并下载至您的设备！文件名：三自由度机械臂运动学分析报告_{studentName}_{studentId}.pdf</span>
          </div>
        )}

        {/* Error Banner */}
        {exportError && (
          <div className="bg-amber-50 border-b border-amber-200 px-5 py-2.5 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{exportError}</span>
            </div>
            <button
              type="button"
              onClick={handleBrowserPrint}
              className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-700 text-white font-semibold transition cursor-pointer"
            >
              立即打印 / 另存 PDF
            </button>
          </div>
        )}

        {/* Report Preview Container (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100/60 flex justify-center">
          
          {/* Printable A4 Report Canvas */}
          <div 
            ref={reportRef}
            className="w-full max-w-[800px] bg-white border border-slate-300 rounded-xl shadow-lg p-6 sm:p-8 text-slate-800 relative select-text"
            style={{ minHeight: '1050px' }}
          >
            {/* Academic Header Banner */}
            <div className="border-b-2 border-blue-600 pb-4 mb-5">
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-[11px] font-bold text-blue-700 tracking-wider uppercase mb-1">
                    智能制造学院实验中心 · 机械臂虚拟仿真实验室
                  </div>
                  <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
                    工业机器人运动学计算与仿真实验报告
                  </h1>
                  <p className="text-xs text-slate-500 mt-0.5">
                    KINEMATICS MODELING, FORWARD COMPUTATION & JACOBIAN ANALYSIS REPORT
                  </p>
                </div>

                <div className="text-right">
                  <div className="inline-block px-2.5 py-1 bg-slate-100 border border-slate-200 rounded font-mono text-[10px] text-slate-600 mb-1">
                    {reportId}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    日期: {reportDate} {reportTime}
                  </div>
                </div>
              </div>
            </div>

            {/* Experiment & Student Info Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200 mb-5 text-xs">
              <div>
                <span className="text-slate-400 block text-[10px]">学员姓名</span>
                <span className="font-bold text-slate-800">{studentName || '未填写'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">学号 / 标识</span>
                <span className="font-mono font-medium text-slate-800">{studentId || '未填写'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">实验台号</span>
                <span className="font-medium text-slate-800">{labGroup}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px]">实验样机型号</span>
                <span className="font-bold text-blue-700">{data.robotModel}</span>
              </div>
            </div>

            {/* Section 1: Standard D-H Parameters Table */}
            <div className="mb-5">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                  一、标准 Denavit-Hartenberg (D-H) 运动学参数表
                </h2>
                <span className="text-[10px] text-slate-500 font-mono">
                  构型标定: {data.presetName} (R_max={data.maxReach}mm)
                </span>
              </div>

              <div className="overflow-hidden rounded-lg border border-slate-200 shadow-2xs">
                <table className="w-full text-xs text-left border-collapse">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-2 px-3 text-center w-16">连杆 i</th>
                      <th className="py-2 px-3 text-center">关节角 θᵢ (deg)</th>
                      <th className="py-2 px-3 text-center">偏置距离 dᵢ (mm)</th>
                      <th className="py-2 px-3 text-center">连杆长度 aᵢ (mm)</th>
                      <th className="py-2 px-3 text-center">扭转角 αᵢ (deg)</th>
                      <th className="py-2 px-3">结构说明</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr className="hover:bg-slate-50/50">
                      <td className="py-2 px-3 font-bold text-slate-800 text-center bg-slate-50/80">Link 1</td>
                      <td className="py-2 px-3 text-center font-mono font-bold text-blue-600">{data.dhParams[0].theta.toFixed(1)}°</td>
                      <td className="py-2 px-3 text-center font-mono">{data.dhParams[0].d}</td>
                      <td className="py-2 px-3 text-center font-mono">{data.dhParams[0].a}</td>
                      <td className="py-2 px-3 text-center font-mono">{data.dhParams[0].alpha}°</td>
                      <td className="py-2 px-3 text-[11px] text-slate-500">基座旋转立柱轴 (J1 回转)</td>
                    </tr>
                    <tr className="hover:bg-slate-50/50">
                      <td className="py-2 px-3 font-bold text-slate-800 text-center bg-slate-50/80">Link 2</td>
                      <td className="py-2 px-3 text-center font-mono font-bold text-blue-600">{data.dhParams[1].theta.toFixed(1)}°</td>
                      <td className="py-2 px-3 text-center font-mono">{data.dhParams[1].d}</td>
                      <td className="py-2 px-3 text-center font-mono font-bold text-slate-900">{data.dhParams[1].a}</td>
                      <td className="py-2 px-3 text-center font-mono">{data.dhParams[1].alpha}°</td>
                      <td className="py-2 px-3 text-[11px] text-slate-500">大臂主摆臂构件 (LR Mate 200iD/4S 标称 150mm)</td>
                    </tr>
                    <tr className="hover:bg-slate-50/50">
                      <td className="py-2 px-3 font-bold text-slate-800 text-center bg-slate-50/80">Link 3</td>
                      <td className="py-2 px-3 text-center font-mono font-bold text-blue-600">{data.dhParams[2].theta.toFixed(1)}°</td>
                      <td className="py-2 px-3 text-center font-mono">{data.dhParams[2].d}</td>
                      <td className="py-2 px-3 text-center font-mono font-bold text-slate-900">{data.dhParams[2].a}</td>
                      <td className="py-2 px-3 text-center font-mono">{data.dhParams[2].alpha}°</td>
                      <td className="py-2 px-3 text-[11px] text-slate-500">前臂与腕部连接杆 (LR Mate 200iD/4S 标称 140mm)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="mt-1 text-[10px] text-slate-500">
                * 注：D-H 变换矩阵通式为 Aᵢ = Rot(z, θᵢ) · Trans(z, dᵢ) · Trans(x, aᵢ) · Rot(x, αᵢ)。本模型精准对齐 LR Mate 200iD/4S 紧凑短臂几何结构。
              </div>
            </div>

            {/* Section 2: Forward Kinematics Calculation & End-Effector TCP Results */}
            <div className="mb-5">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-600"></span>
                二、空间正运动学解算与末端执行器 TCP 位姿
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {/* Joint Angle Inputs & TCP Output Coordinates */}
                <div className="space-y-3">
                  <div className="p-3 bg-blue-50/60 rounded-lg border border-blue-100 text-xs">
                    <span className="font-bold text-blue-900 block mb-1.5 text-[11px]">1. 当前关节变量配置 (Joint Space Angles)</span>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="bg-white p-1.5 rounded border border-blue-200 shadow-2xs">
                        <span className="text-[10px] text-slate-500 block">J0 (θ₀ 基座)</span>
                        <span className="font-mono font-bold text-blue-700">{data.jointAngles.theta0.toFixed(2)}°</span>
                      </div>
                      <div className="bg-white p-1.5 rounded border border-blue-200 shadow-2xs">
                        <span className="text-[10px] text-slate-500 block">J1 (θ₁ 大臂)</span>
                        <span className="font-mono font-bold text-blue-700">{data.jointAngles.theta1.toFixed(2)}°</span>
                      </div>
                      <div className="bg-white p-1.5 rounded border border-blue-200 shadow-2xs">
                        <span className="text-[10px] text-slate-500 block">J2 (θ₂ 小臂)</span>
                        <span className="font-mono font-bold text-blue-700">{data.jointAngles.theta2.toFixed(2)}°</span>
                      </div>
                    </div>
                  </div>

                  {/* TCP Coordinates Result Card */}
                  <div className="p-3 bg-emerald-50/60 rounded-lg border border-emerald-100 text-xs">
                    <span className="font-bold text-emerald-900 block mb-1.5 text-[11px]">2. 末端执行器工具中心点 (TCP 笛卡尔坐标)</span>
                    <div className="grid grid-cols-3 gap-2 text-center mb-2">
                      <div className="bg-white p-1.5 rounded border border-emerald-200 shadow-2xs">
                        <span className="text-[10px] text-slate-500 block">X 轴坐标</span>
                        <span className="font-mono font-black text-emerald-700 text-sm">{data.tcp.x.toFixed(2)} <span className="text-[10px] font-normal text-slate-400">mm</span></span>
                      </div>
                      <div className="bg-white p-1.5 rounded border border-emerald-200 shadow-2xs">
                        <span className="text-[10px] text-slate-500 block">Y 轴坐标</span>
                        <span className="font-mono font-black text-emerald-700 text-sm">{data.tcp.y.toFixed(2)} <span className="text-[10px] font-normal text-slate-400">mm</span></span>
                      </div>
                      <div className="bg-white p-1.5 rounded border border-emerald-200 shadow-2xs">
                        <span className="text-[10px] text-slate-500 block">Z 轴坐标</span>
                        <span className="font-mono font-black text-emerald-700 text-sm">{data.tcp.z.toFixed(2)} <span className="text-[10px] font-normal text-slate-400">mm</span></span>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="bg-white/80 p-1 rounded border border-emerald-100 text-[10px]">
                        <span className="text-slate-400">Roll (翻滚)</span>
                        <span className="font-mono font-bold text-slate-700 block">{data.tcp.roll.toFixed(1)}°</span>
                      </div>
                      <div className="bg-white/80 p-1 rounded border border-emerald-100 text-[10px]">
                        <span className="text-slate-400">Pitch (俯仰)</span>
                        <span className="font-mono font-bold text-slate-700 block">{data.tcp.pitch.toFixed(1)}°</span>
                      </div>
                      <div className="bg-white/80 p-1 rounded border border-emerald-100 text-[10px]">
                        <span className="text-slate-400">Yaw (偏航)</span>
                        <span className="font-mono font-bold text-slate-700 block">{data.tcp.yaw.toFixed(1)}°</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4x4 Homogeneous Transformation Matrix */}
                <div className="p-3 bg-slate-900 text-slate-200 rounded-lg border border-slate-800 text-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono font-bold text-slate-300 text-[11px]">3. 末端齐次变换矩阵 T₃⁰ (4×4 Matrix)</span>
                      <span className="text-[9px] text-slate-400 font-mono">T₃⁰ = A₁ · A₂ · A₃</span>
                    </div>

                    <div className="bg-slate-950 p-2.5 rounded border border-slate-800 font-mono text-[10.5px] leading-relaxed shadow-inner">
                      {data.T3.map((row, rIdx) => (
                        <div key={rIdx} className="grid grid-cols-4 gap-1 text-center py-0.5">
                          {row.map((val, cIdx) => (
                            <span 
                              key={cIdx} 
                              className={`${cIdx === 3 ? 'text-emerald-400 font-bold' : rIdx === 3 ? 'text-slate-500' : 'text-blue-300'}`}
                            >
                              {val.toFixed(3)}
                            </span>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="text-[10px] text-slate-400 mt-2 pt-2 border-t border-slate-800 flex justify-between">
                    <span>旋转矩阵 R₃⁰ (姿态方向余弦)</span>
                    <span className="text-emerald-400">位置矢量 P₃⁰ = [{data.tcp.x.toFixed(1)}, {data.tcp.y.toFixed(1)}, {data.tcp.z.toFixed(1)}]ᵀ</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 3: Jacobian Matrix & Singularity Diagnostics */}
            <div className="mb-5">
              <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-purple-600"></span>
                三、雅可比矩阵解算与奇异位形辨识 (Jacobian & Singularity)
              </h2>

              <div className="p-3 bg-purple-50/50 rounded-lg border border-purple-200 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                  
                  {/* 3x3 Velocity Jacobian Grid */}
                  <div>
                    <span className="font-bold text-purple-950 block mb-1 text-[11px]">
                      3×3 线速度雅可比数值网格 J_v(θ) [mm/rad]
                    </span>
                    <div className="bg-white p-2.5 rounded-lg border border-purple-200 font-mono text-[11px] shadow-2xs">
                      {data.jacobian.matrix.map((row, rIdx) => (
                        <div key={rIdx} className="grid grid-cols-3 gap-2 text-center py-1 border-b border-purple-50 last:border-b-0">
                          {row.map((val, cIdx) => (
                            <span key={cIdx} className="text-purple-900 font-bold">
                              {val.toFixed(2)}
                            </span>
                          ))}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Diagnostic Metrics & Singularity Status */}
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2 text-center">
                      <div className="bg-white p-2 rounded border border-purple-200 shadow-2xs">
                        <span className="text-[10px] text-slate-500 block">雅可比行列式 det(J_v)</span>
                        <span className={`font-mono font-black text-sm ${data.jacobian.status === 'singular' ? 'text-rose-600' : 'text-purple-700'}`}>
                          {data.jacobian.det.toFixed(2)}
                        </span>
                      </div>
                      <div className="bg-white p-2 rounded border border-purple-200 shadow-2xs">
                        <span className="text-[10px] text-slate-500 block">吉川灵巧度指标 μ</span>
                        <span className="font-mono font-black text-sm text-purple-700">
                          {data.jacobian.manipulability.toFixed(2)} <span className="text-[10px] font-normal text-slate-400">({data.jacobian.manipulabilityPercent.toFixed(0)}%)</span>
                        </span>
                      </div>
                    </div>

                    <div className={`p-2.5 rounded-lg border text-[11px] ${
                      data.jacobian.status === 'singular'
                        ? 'bg-rose-50 border-rose-300 text-rose-900'
                        : data.jacobian.status === 'warning'
                          ? 'bg-amber-50 border-amber-300 text-amber-900'
                          : 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    }`}>
                      <div className="font-bold flex items-center gap-1.5 mb-1">
                        {data.jacobian.status === 'singular' ? (
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                        ) : (
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                        )}
                        <span>奇异位形诊断: {data.jacobian.statusLabel} ({data.jacobian.singularityType})</span>
                      </div>
                      <div className="text-[10.5px] leading-relaxed opacity-90">
                        {data.jacobian.physicalExplanation}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Section 4: Notes & Instructor Signature / Stamp */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-slate-200 text-xs">
              <div className="md:col-span-2">
                <span className="font-bold text-slate-800 block mb-1 text-[11px]">四、实验分析心得与算法校验</span>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="w-full text-xs p-2 rounded border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-700 leading-relaxed resize-none"
                  placeholder="填写实验心得、运动学闭环校验结果或观察到的奇异现象..."
                />
              </div>

              {/* Stamp & Evaluation Badge */}
              <div className="flex flex-col justify-between p-2.5 bg-slate-50 rounded-lg border border-slate-200 relative">
                <div>
                  <span className="font-bold text-slate-800 block text-[11px] mb-1">五、教师评阅与考评成绩</span>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] text-slate-500">考评状态:</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                      通过 (Qualified)
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    指导教师评语: 运动学计算正确，D-H 矩阵与雅可比分析严谨。
                  </div>
                </div>

                {/* Instructor Signature */}
                <div className="mt-2 pt-2 border-t border-slate-200 flex items-center justify-between">
                  <div className="text-[11px] font-bold text-slate-700">
                    指导教师: <span className="font-serif text-slate-900 text-xs">{instructor}</span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    智能制造学院实验中心
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="mt-6 pt-3 border-t border-slate-200 flex items-center justify-between text-[10px] text-slate-400 font-mono">
              <span>系统: FANUC LR Mate 200iD/4S 运动学仿真工作台</span>
              <span>页码: 1 / 1 · 防伪校验码: {reportId.slice(-6)}</span>
            </div>

          </div>
        </div>

        {/* Modal Footer Bar */}
        <div className="px-5 py-3 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-xs">
          <div className="text-slate-500 text-[11px] flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>当前所有计算数据均来自当前 3D 机械臂仿真器实时求解器，导出无损真实结果。</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-medium transition cursor-pointer"
            >
              关闭
            </button>
            <button
              onClick={handleExportPDF}
              disabled={isExporting}
              className="px-5 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>下载 PDF 文件</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
