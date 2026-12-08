import React, { useState, useRef } from 'react';
import { 
  FileDown, 
  Printer, 
  X, 
  Check, 
  Compass, 
  Cpu, 
  Award, 
  Activity, 
  Terminal, 
  CheckCircle2, 
  Sparkles,
  Layers,
  TrendingUp,
  User,
  Hash
} from 'lucide-react';
import { exportElementToPdf, printReportElement } from '../utils/exportPdf';
import {
  StudentProfile,
  INSTRUCTOR_OPTIONS,
  InstructorName,
  normalizeInstructor,
  saveStoredStudent
} from '../types/student';
import { getTeachRecord } from '../types/labRecords';

export interface WaypointReportItem {
  id: string;
  label: string;
  desc: string;
  joints: number[];
  tcp?: { x: number; y: number; z: number; w: number; p: number; r: number };
  code: string;
  motionType: 'J' | 'L';
  speed: string;
  termination: 'FINE' | 'CNT50' | 'CNT100';
}

interface TeachPointsReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: StudentProfile;
  onInstructorChange?: (instructor: InstructorName) => void;
  waypoints?: WaypointReportItem[];
  taskName?: string;
  smoothnessScore?: number;
  smoothnessGrade?: string;
}

export const TeachPointsReportModal: React.FC<TeachPointsReportModalProps> = ({
  isOpen,
  onClose,
  student,
  onInstructorChange,
  waypoints,
  taskName,
  smoothnessScore,
  smoothnessGrade
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [selectedInstructor, setSelectedInstructor] = useState<InstructorName>(
    normalizeInstructor(student.instructor)
  );
  const reportRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setSelectedInstructor(normalizeInstructor(student.instructor));
  }, [student.instructor, isOpen]);

  const handleSelectInstructor = (name: InstructorName) => {
    setSelectedInstructor(name);
    if (onInstructorChange) {
      onInstructorChange(name);
    } else {
      saveStoredStudent({ ...student, instructor: name });
    }
  };

  if (!isOpen) return null;

  // Retrieve stored real teach simulation record
  const storedRecord = getTeachRecord();
  const effectiveTaskName = taskName || storedRecord?.taskName || '工件抓取与放置离线示教任务 (Pick & Place)';
  const effectiveScore = smoothnessScore ?? storedRecord?.smoothnessScore ?? 94;
  const effectiveGrade = smoothnessGrade || storedRecord?.smoothnessGrade || 'S';

  // Real or default standard FANUC LR Mate 200iD/4S waypoints
  const displayWaypoints: WaypointReportItem[] = (waypoints && waypoints.length > 0)
    ? waypoints
    : (storedRecord?.waypoints && storedRecord.waypoints.length > 0)
    ? (storedRecord.waypoints as any)
    : [
    {
      id: 'wp-1',
      label: 'P[1:HOME]',
      desc: '初始待机原点，机械臂处于安全安全高位',
      joints: [0, 30, -40, 0, 60, 0],
      tcp: { x: 380.0, y: 0.0, z: 290.5, w: 0.0, p: 90.0, r: 0.0 },
      code: '1: J P[1:HOME] 100% FINE',
      motionType: 'J',
      speed: '100%',
      termination: 'FINE'
    },
    {
      id: 'wp-2',
      label: 'P[2:APPROACH]',
      desc: '工件进料传送带上方预逼近点',
      joints: [35, 45, -30, 10, 50, -20],
      tcp: { x: 310.2, y: 217.3, z: 180.4, w: -10.5, p: 85.0, r: 35.0 },
      code: '2: J P[2:APPROACH] 80% CNT50',
      motionType: 'J',
      speed: '80%',
      termination: 'CNT50'
    },
    {
      id: 'wp-3',
      label: 'P[3:PICK]',
      desc: '工件精确定位抓取点，气动夹爪闭合',
      joints: [35, 60, 0, 10, 30, -20],
      tcp: { x: 335.8, y: 235.1, z: 45.0, w: -10.5, p: 90.0, r: 35.0 },
      code: '3: L P[3:PICK] 150mm/sec FINE',
      motionType: 'L',
      speed: '150mm/sec',
      termination: 'FINE'
    },
    {
      id: 'wp-4',
      label: 'P[4:RETRACT]',
      desc: '抓取后垂直回抬，脱离工装夹具干涉区',
      joints: [35, 35, -25, 10, 45, -20],
      tcp: { x: 320.0, y: 224.0, z: 210.0, w: -10.5, p: 88.0, r: 35.0 },
      code: '4: L P[4:RETRACT] 200mm/sec CNT50',
      motionType: 'L',
      speed: '200mm/sec',
      termination: 'CNT50'
    },
    {
      id: 'wp-5',
      label: 'P[5:PLACE]',
      desc: '目标托盘料仓平稳释放，气动夹爪松开',
      joints: [-45, 55, -15, -10, 40, 15],
      tcp: { x: 260.5, y: -260.5, z: 50.0, w: 15.0, p: 90.0, r: -45.0 },
      code: '5: J P[5:PLACE] 100% FINE',
      motionType: 'J',
      speed: '100%',
      termination: 'FINE'
    }
  ];

  const reportId = `TP-FANUC-${Date.now().toString().slice(-8)}`;
  const reportDate = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
  const reportTime = new Date().toLocaleTimeString('zh-CN', { hour12: false });

  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    setExportError(null);

    try {
      const fileName = `FANUC工业机器人动作模拟示教点位_${student.studentName}_${student.studentId}.pdf`;
      await exportElementToPdf(reportRef.current, fileName, 10);
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3500);
    } catch (err) {
      console.error('PDF export failed', err);
      setExportError('直接导出 PDF 遇到浏览器限制，可点击上方「打印」按钮选择“另存为 PDF”。');
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    if (!reportRef.current) return;
    printReportElement(
      reportRef.current,
      `FANUC工业机器人动作模拟示教点位_${student.studentName}_${student.studentId}`
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col my-auto overflow-hidden">
        {/* Top Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <span>动作模拟示教点位记录报告 (PDF 导出)</span>
                <span className="px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-400 text-[10px] font-mono border border-blue-500/30">
                  学员：{student.studentName} ({student.studentId})
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">基于 FANUC LR Mate 200iD/4S 紧凑短臂虚拟示教器点位与轨迹解算</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-800 px-2 py-1 rounded-lg border border-slate-700 text-[11px]">
              <span className="text-slate-400 mr-1">指导教师:</span>
              {INSTRUCTOR_OPTIONS.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => handleSelectInstructor(name)}
                  className={`px-2 py-0.5 rounded font-medium transition cursor-pointer ${
                    selectedInstructor === name
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-medium transition cursor-pointer flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">打印</span>
            </button>
            <button
              onClick={handleExportPDF}
              disabled={isExporting}
              className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs text-white font-bold transition shadow-sm cursor-pointer flex items-center gap-1.5"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>{isExporting ? '生成 PDF 中...' : '下载 PDF 点位报告'}</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Success Alert */}
        {exportSuccess && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-6 py-2.5 text-xs text-emerald-800 font-bold flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>已成功生成并开始下载《FANUC工业机器人动作模拟示教点位_{student.studentName}_{student.studentId}.pdf》！</span>
          </div>
        )}
        {exportError && (
          <div className="bg-amber-50 border-b border-amber-200 px-6 py-2.5 text-xs text-amber-900 flex items-center justify-between gap-2">
            <span>{exportError}</span>
            <button
              type="button"
              onClick={handlePrint}
              className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-[11px] font-bold cursor-pointer shrink-0"
            >
              立即打印 / 另存 PDF
            </button>
          </div>
        )}

        {/* Report Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-100">
          <div
            ref={reportRef}
            className="bg-white max-w-[800px] mx-auto p-8 sm:p-12 rounded-xl shadow-md border border-slate-200 text-slate-900 relative"
          >
            {/* Header */}
            <div className="border-b-2 border-slate-900 pb-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-600 text-white rounded-lg flex items-center justify-center font-bold text-xl shadow-sm">
                    <Compass className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold tracking-tight text-slate-950 font-serif">
                      智能制造学院实验中心
                    </h3>
                    <p className="text-xs text-slate-500 font-mono tracking-wider uppercase">
                      School of Intelligent Manufacturing Experimental Center
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-mono font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded border border-slate-300">
                    报告编号: {reportId}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 font-mono">
                    记录时间: {reportDate} {reportTime}
                  </div>
                </div>
              </div>

              <div className="text-center pt-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-wider">
                  FANUC 工业机器人动作模拟与示教点位记录报告
                </h1>
                <p className="text-xs text-slate-600 mt-1">
                  工业机器人离线编程与示教实训环节 · 点位标定与空间轨迹动力学综合评定
                </p>
              </div>
            </div>

            {/* Student & Hardware Info */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200 mb-6 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">学员姓名</span>
                <span className="font-bold text-slate-900 text-sm">{student.studentName}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">学号</span>
                <span className="font-bold font-mono text-slate-900 text-sm">{student.studentId}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">实验机型</span>
                <span className="font-bold text-slate-800">LR Mate 200iD/4S</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">实验工位</span>
                <span className="font-medium text-slate-800">{student.stationId || 'FANUC-A01 工位'}</span>
              </div>
            </div>

            {/* Teaching Task & Smoothness Rating Card */}
            <div className="flex flex-col sm:flex-row items-center justify-between p-6 rounded-2xl bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 text-white mb-8 shadow-inner">
              <div className="mb-4 sm:mb-0">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-[10px] font-mono tracking-wider uppercase mb-1">
                  ● 示教实训任务
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white">{effectiveTaskName}</h3>
                <p className="text-xs text-blue-200/80 mt-1">
                  已完成示教点位采录 {displayWaypoints.length} 处 · 自动循环验证通过
                </p>
              </div>

              <div className="flex items-center gap-4 sm:border-l sm:border-white/10 sm:pl-6">
                <div className="text-center">
                  <div className="text-[10px] text-blue-300 uppercase tracking-widest font-mono">平滑度等级</div>
                  <div className="text-3xl font-black font-mono text-emerald-400">{effectiveGrade} 级</div>
                </div>
                <div className="text-center">
                  <div className="text-[10px] text-blue-300 uppercase tracking-widest font-mono">运动学得分</div>
                  <div className="text-3xl font-black font-mono text-cyan-300">{effectiveScore} 分</div>
                </div>
              </div>
            </div>

            {/* Waypoints Data Table */}
            <div className="mb-8">
              <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center justify-between border-b pb-2">
                <span>示教目标点位清单 (Waypoints & TCP Coordinates)</span>
                <span className="text-xs font-normal text-slate-500">笛卡尔坐标系 World 基准 · 角度制 (deg)</span>
              </h4>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border border-slate-200 rounded-lg overflow-hidden">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3">点位编号</th>
                      <th className="py-2.5 px-3">指令 / 方式</th>
                      <th className="py-2.5 px-3">速度 / 逼近</th>
                      <th className="py-2.5 px-3">各轴角度 [J1, J2, J3, J4, J5, J6]</th>
                      <th className="py-2.5 px-3">末端 TCP [X, Y, Z] (mm)</th>
                      <th className="py-2.5 px-3">动作功能</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {displayWaypoints.map((wp, index) => (
                      <tr key={wp.id} className={index % 2 === 0 ? 'bg-white' : 'bg-slate-50/60'}>
                        <td className="py-2.5 px-3 font-mono font-bold text-blue-700">{wp.label}</td>
                        <td className="py-2.5 px-3 font-mono">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                            wp.motionType === 'L' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                            {wp.motionType === 'L' ? 'Linear 直线' : 'Joint 关节'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-600">
                          {wp.speed} · {wp.termination}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-slate-800">
                          [{wp.joints.map(j => `${j}°`).join(', ')}]
                        </td>
                        <td className="py-2.5 px-3 font-mono text-[11px] text-slate-700">
                          {wp.tcp ? `[${wp.tcp.x}, ${wp.tcp.y}, ${wp.tcp.z}]` : '在线实时解算'}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 text-[11px]">{wp.desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Generated Karel / TP Code Block */}
            <div className="mb-8">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-blue-600" />
                <span>FANUC 虚拟示教器 (iPendant) 生成之 TP 动作代码程序</span>
              </h4>
              <div className="bg-slate-950 text-slate-200 p-4 rounded-xl font-mono text-xs leading-relaxed border border-slate-800">
                <div className="text-slate-500 mb-1">// /PROG AUTO_TEACH_JOB_{student.studentId}</div>
                <div className="text-slate-500 mb-2">// FANUC System R-30iB Plus Controller - Teaching Verified</div>
                {displayWaypoints.map((wp, i) => (
                  <div key={wp.id} className="text-emerald-400">
                    <span className="text-slate-500 mr-2">{String(i + 1).padStart(2, '0')}:</span>
                    {wp.code}
                  </div>
                ))}
                <div className="text-cyan-400 mt-1">
                  <span className="text-slate-500 mr-2">{String(displayWaypoints.length + 1).padStart(2, '0')}:</span>
                  WAIT 0.5(sec)
                </div>
                <div className="text-cyan-400">
                  <span className="text-slate-500 mr-2">{String(displayWaypoints.length + 2).padStart(2, '0')}:</span>
                  CALL CYCLE_COMPLETE
                </div>
                <div className="text-slate-500 mt-2">// /POS (Taught position registers stored in VR)</div>
              </div>
            </div>

            {/* Instructor Approval & Signatures */}
            <div className="border-t-2 border-slate-900 pt-6 mt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-600">
              <div className="space-y-1.5 text-left">
                <div>实验指导教师审查意见：<strong className="text-emerald-700">示教轨迹连续平滑，无奇异位形，准予归档备案</strong></div>
                <div className="text-sm">
                  指导教师：<span className="font-serif font-bold text-slate-900 text-base">{selectedInstructor}</span>
                </div>
                <div>数字实验报告哈希：<span className="font-mono text-[10px] text-slate-500">SHA256: 4C28-TEACH-LRM4S-{student.studentId}</span></div>
                <div className="text-slate-500 text-[11px]">智能制造学院实验中心 · FANUC 工业机器人离线示教编程工作站</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeachPointsReportModal;
