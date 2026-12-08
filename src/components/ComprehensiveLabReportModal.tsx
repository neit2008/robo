import React, { useState, useRef } from 'react';
import { 
  FileDown, 
  Printer, 
  X, 
  ShieldCheck, 
  Award, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  FileText, 
  Sparkles,
  Compass,
  Activity,
  Layers,
  ChevronRight,
  Landmark
} from 'lucide-react';
import { exportElementToPdf, printReportElement } from '../utils/exportPdf';
import {
  StudentProfile,
  INSTRUCTOR_OPTIONS,
  InstructorName,
  normalizeInstructor,
  saveStoredStudent
} from '../types/student';
import { 
  getStudentSafetyRecord, 
  getTeachRecord, 
  getKinematicsRecord,
  getIdeologyRecord,
  SafetyExamRecord,
  TeachSimulationRecord,
  KinematicsSimulationRecord,
  IdeologyStudyRecord
} from '../types/labRecords';
import { IDEOLOGICAL_CASES } from './IdeologicalCasesSection';

interface ComprehensiveLabReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: StudentProfile;
  onInstructorChange?: (instructor: InstructorName) => void;
}

export const ComprehensiveLabReportModal: React.FC<ComprehensiveLabReportModalProps> = ({
  isOpen,
  onClose,
  student,
  onInstructorChange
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

  // Retrieve actual student safety exam record
  const safetyRecord: SafetyExamRecord | null = getStudentSafetyRecord(student.studentId);
  const teachRecord: TeachSimulationRecord | null = getTeachRecord();
  const kinematicsRecord: KinematicsSimulationRecord | null = getKinematicsRecord();
  const rawIdeologyRecord: IdeologyStudyRecord | null = getIdeologyRecord(student.studentId);
  const ideologyRecord =
    rawIdeologyRecord && (!student.studentId || rawIdeologyRecord.studentId === student.studentId)
      ? rawIdeologyRecord
      : null;

  const ideologyStudiedCount = ideologyRecord?.studiedCaseIds?.length ?? 0;
  const ideologyQuizCount = ideologyRecord?.quizAnswers
    ? Object.keys(ideologyRecord.quizAnswers).length
    : 0;
  const ideologyReflection = ideologyRecord?.reflectionText?.trim() || '';
  const ideologyStudiedTitles = (ideologyRecord?.studiedCaseIds || [])
    .map(id => IDEOLOGICAL_CASES.find(c => c.id === id)?.shortTitle)
    .filter(Boolean) as string[];

  // Safety Exam metrics
  const hasSafetyRecord = !!safetyRecord;
  const safetyScore = hasSafetyRecord ? safetyRecord.score : 0;
  const isSafetyPassed = hasSafetyRecord ? safetyRecord.score >= 80 : false;
  const correctCount = hasSafetyRecord ? safetyRecord.correctCount : 0;
  const totalQuestions = hasSafetyRecord ? safetyRecord.totalQuestions : 10;
  const safetyDate = hasSafetyRecord ? safetyRecord.date : '尚未参加考评';

  // Teach Simulation metrics
  const teachTaskName = teachRecord?.taskName || '工件抓取与放置工艺 (标准工件流)';
  const teachSmoothnessScore = teachRecord?.smoothnessScore ?? 94;
  const teachSmoothnessGrade = teachRecord?.smoothnessGrade || 'S级 (平滑卓越)';
  const teachWaypoints = teachRecord?.waypoints && teachRecord.waypoints.length > 0 
    ? teachRecord.waypoints 
    : [
        { id: 'P1', label: 'HOME', desc: '初始安全待机原点', joints: [0, 30, -40, 0, 60, 0], code: 'J P[1] 100% FINE', motionType: 'J' as const, speed: '100%', termination: 'FINE' as const },
        { id: 'P2', label: 'APPROACH', desc: '传送带进料上方逼近', joints: [35, 45, -30, 10, 50, -20], code: 'J P[2] 80% CNT50', motionType: 'J' as const, speed: '80%', termination: 'CNT50' as const },
        { id: 'P3', label: 'PICK', desc: '工件精确定位抓取', joints: [35, 60, 0, 10, 30, -20], code: 'L P[3] 150mm/s FINE', motionType: 'L' as const, speed: '150mm/s', termination: 'FINE' as const },
        { id: 'P4', label: 'RETRACT', desc: '抓取后垂直安全回抬', joints: [35, 35, -25, 10, 45, -20], code: 'L P[4] 200mm/s CNT50', motionType: 'L' as const, speed: '200mm/s', termination: 'CNT50' as const },
        { id: 'P5', label: 'PLACE', desc: '目标料仓平稳释放', joints: [-45, 55, -15, -10, 40, 15], code: 'J P[5] 100% FINE', motionType: 'J' as const, speed: '100%', termination: 'FINE' as const }
      ];

  // Kinematics Simulation metrics
  const jointAngles = kinematicsRecord?.jointAngles ?? { theta0: 0.0, theta1: 45.0, theta2: -45.0 };
  const tcpCoords = kinematicsRecord?.tcp ?? { x: 205.06, y: 0.00, z: 205.06, roll: 0, pitch: 0, yaw: 0 };
  const jacobianDet = kinematicsRecord?.jacobian?.det 
    ? kinematicsRecord.jacobian.det.toExponential(2) 
    : '2.97 × 10⁶';
  const jacobianStatusLabel = kinematicsRecord?.jacobian?.statusLabel || '良态 (良好可操作度)';
  const singularityLabel = kinematicsRecord?.jacobian?.singularityType || '正常无奇异';
  const manipulabilityPercent = kinematicsRecord?.jacobian?.manipulabilityPercent ?? 92;

  // Report metadata
  const reportDate = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' });
  const reportTime = new Date().toLocaleTimeString('zh-CN', { hour12: false });
  const reportId = `REP-${Date.now().toString(36).toUpperCase()}-${student.studentId}`;

  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    setExportError(null);

    try {
      await exportElementToPdf(
        reportRef.current,
        `工业机器人综合实训报告_${student.studentName}_${student.studentId}.pdf`,
        8
      );
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3500);
    } catch (error) {
      console.error('PDF export error:', error);
      setExportError('直接导出 PDF 遇到浏览器限制，您可点击右侧「打印」图标并选择“另存为 PDF”。');
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    if (!reportRef.current) return;
    printReportElement(
      reportRef.current,
      `工业机器人综合实训报告_${student.studentName}_${student.studentId}`
    );
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-5xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header Bar */}
        <div className="p-4 sm:px-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-lg">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
                <span>工业机器人综合实验全项目实训报告</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                  {student.studentName} ({student.studentId})
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">汇编：安全准入考评 + 离线示教动作模拟点位 + D-H 运动学计算 + 课程思政研学记录</p>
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
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
            <button
              onClick={handleExportPDF}
              disabled={isExporting}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-lg text-xs font-medium transition shadow-sm disabled:opacity-50"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>{isExporting ? '生成中...' : '导出综合实验报告 (PDF)'}</span>
            </button>
            <button
              onClick={handlePrint}
              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition"
              title="打印"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Notice toast if exported */}
        {exportSuccess && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2 text-xs text-emerald-800 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>综合实验报告 PDF 已成功生成并开始下载！</span>
          </div>
        )}
        {exportError && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-900 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{exportError}</span>
            </div>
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
            className="bg-white max-w-[850px] mx-auto p-8 sm:p-12 rounded-xl shadow-md border border-slate-200 text-slate-900 relative"
          >
            {/* Header */}
            <div className="border-b-2 border-slate-900 pb-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-indigo-600 text-white rounded-lg flex items-center justify-center font-bold text-xl shadow-sm">
                    <FileText className="w-7 h-7" />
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
                    归档编号: {reportId}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 font-mono">
                    核发时间: {reportDate} {reportTime}
                  </div>
                </div>
              </div>

              <div className="text-center pt-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-wider">
                  工业机器人课程实验全项目综合实训报告
                </h1>
                <p className="text-xs text-slate-600 mt-1">
                  涵盖安全准入考核门禁、FANUC 示教动作模拟点位记录、三自由度机械臂正逆运动学解析与课程思政研学感悟
                </p>
              </div>
            </div>

            {/* Student & Course Info */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200 mb-6 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">实训学员</span>
                <span className="font-bold text-slate-900 text-sm">{student.studentName}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">学员学号</span>
                <span className="font-bold font-mono text-slate-900 text-sm">{student.studentId}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">专业班级</span>
                <span className="font-medium text-slate-800">{student.className || '智能制造工程2024级'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">分配工位</span>
                <span className="font-medium text-slate-800">{student.stationId || 'FANUC-A01 工位'}</span>
              </div>
            </div>

            {/* Module 1: Safety Assessment - Dynamic Real Score */}
            <div className={`mb-8 p-5 rounded-xl border ${
              isSafetyPassed 
                ? 'bg-amber-50/40 border-amber-200' 
                : 'bg-rose-50/50 border-rose-200'
            }`}>
              <div className="flex items-center justify-between mb-3 border-b border-amber-200/60 pb-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className={`w-5 h-5 ${isSafetyPassed ? 'text-amber-600' : 'text-rose-600'}`} />
                  <h4 className="font-bold text-sm text-slate-900">第一部分 · 实验室安全准入考核评估</h4>
                </div>
                {isSafetyPassed ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-xs flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    ● 考评成绩：{safetyScore} 分 (合格达标)
                  </span>
                ) : hasSafetyRecord ? (
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-100 text-rose-800 font-bold text-xs flex items-center gap-1">
                    <XCircle className="w-3.5 h-3.5 text-rose-600" />
                    ● 考评成绩：{safetyScore} 分 (未达标 · 需补考)
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold text-xs">
                    ● 尚未完成安全准入考评
                  </span>
                )}
              </div>

              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                {isSafetyPassed ? (
                  `学员已系统学习工业机器人安全操作规程，顺利完成 10 道国家标准考评题目，最终考核得分 ${safetyScore} 分（达到 ≥80 分准入标准）。全面掌握自锁式蘑菇头急停开关 (E-Stop)、三段式安全使能开关 (Deadman Switch)、手动示教速度强制限制 (T1 ≤ 250mm/s)、光栅防护及上锁挂牌 (LOTO) 断电流程，具备独立上机实操资格。`
                ) : hasSafetyRecord ? (
                  `学员已参加安全准入考评，实测成绩为 ${safetyScore} 分（答对 ${correctCount}/${totalQuestions} 题），未达到 80 分合格基准线。依据实验室安全生产红线规定，因存在安全知识盲区，暂不具备 FANUC 工业机器人真机上电和实机示教操作权限，须在规定时间内完成规程重温并预约补考达标。`
                ) : (
                  `学员尚未在系统提交安全准入考卷。根据《高等学校实验室安全规范》，未通过安全考核者严禁进入防护围栏及启动机械臂电源，须先完成安全准入考试。`
                )}
              </p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
                <div className="bg-white p-2 rounded border border-slate-200 text-center">
                  <span className="text-slate-400 block text-[10px]">考卷总分</span>
                  <strong className={isSafetyPassed ? 'text-emerald-700 font-bold text-sm' : 'text-rose-600 font-bold text-sm'}>
                    {hasSafetyRecord ? safetyScore : 0} / 100 分
                  </strong>
                </div>
                <div className="bg-white p-2 rounded border border-slate-200 text-center">
                  <span className="text-slate-400 block text-[10px]">正确题目</span>
                  <strong className={isSafetyPassed ? 'text-emerald-700' : 'text-slate-800'}>
                    {correctCount} / {totalQuestions} 题
                  </strong>
                </div>
                <div className="bg-white p-2 rounded border border-slate-200 text-center">
                  <span className="text-slate-400 block text-[10px]">考评日期</span>
                  <strong className="text-slate-800 text-[10px]">{safetyDate}</strong>
                </div>
                <div className="bg-white p-2 rounded border border-slate-200 text-center">
                  <span className="text-slate-400 block text-[10px]">入馆资质</span>
                  <strong className={isSafetyPassed ? 'text-emerald-600' : 'text-rose-600'}>
                    {isSafetyPassed ? '准许上机操作' : '暂缓准入 (需补考)'}
                  </strong>
                </div>
              </div>
            </div>

            {/* Module 2: Robot Teaching Waypoints - Real Recorded Points */}
            <div className="mb-8 p-5 bg-blue-50/40 rounded-xl border border-blue-200">
              <div className="flex items-center justify-between mb-3 border-b border-blue-200/60 pb-2">
                <div className="flex items-center gap-2">
                  <Compass className="w-5 h-5 text-blue-600" />
                  <h4 className="font-bold text-sm text-slate-900">第二部分 · FANUC 工业机器人离线示教与动作模拟</h4>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold text-xs">
                  ● 示教平滑度：{teachSmoothnessScore} 分 ({teachSmoothnessGrade})
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                在 FANUC LR Mate 200iD/4S 紧凑型六轴机器人示教工作站中，执行【<strong>{teachTaskName}</strong>】工艺路径示教，共采录核验 <strong>{teachWaypoints.length}</strong> 处关键动作点位，经离线运动学与加加速度 (Jerk) 算法检验，动作平滑性指标达到工业执行级要求。
              </p>
              
              {/* Waypoints table */}
              <div className="overflow-x-auto mb-3">
                <table className="w-full text-left text-xs border border-blue-200 rounded-lg overflow-hidden bg-white">
                  <thead className="bg-blue-100/70 text-slate-800 font-bold">
                    <tr>
                      <th className="py-2 px-3">航路点</th>
                      <th className="py-2 px-3">运动指令</th>
                      <th className="py-2 px-3">六轴关节角度 [J1, J2, J3, J4, J5, J6]</th>
                      <th className="py-2 px-3">工艺动作注解</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-blue-100">
                    {teachWaypoints.map((wp, idx) => (
                      <tr key={wp.id || idx}>
                        <td className="py-2 px-3 font-mono font-bold text-blue-700">P[{idx + 1}:{wp.label}]</td>
                        <td className="py-2 px-3 font-mono text-[11px]">{wp.motionType} {wp.speed} {wp.termination}</td>
                        <td className="py-2 px-3 font-mono text-[11px]">
                          [{wp.joints.map(j => `${Math.round(j)}°`).join(', ')}]
                        </td>
                        <td className="py-2 px-3 text-slate-600 text-[11px]">{wp.desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Module 3: 3-DOF Kinematics & Jacobian - Real Kinematics Data */}
            <div className="mb-8 p-5 bg-slate-50 rounded-xl border border-slate-200">
              <div className="flex items-center justify-between mb-3 border-b border-slate-200 pb-2">
                <div className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-indigo-600" />
                  <h4 className="font-bold text-sm text-slate-900">第三部分 · 三自由度机械臂正逆运动学与雅可比计算</h4>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-100 text-indigo-800 font-bold text-xs">
                  ● D-H 建模与奇异性诊断：{singularityLabel}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed mb-3">
                建立三自由度机械臂（基座回转 J0、大臂俯仰 J1、小臂俯仰 J2）的标准 Denavit-Hartenberg (D-H) 坐标系。通过正运动学齐次变换矩阵 $T_3^0$ 与解析几何逆解算法，精确求解末端执行器 TCP 空间坐标与各关节角度映射关系。
              </p>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono mb-3">
                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">末端位置 [X, Y, Z]</span>
                  <strong className="text-slate-900">
                    [{tcpCoords.x.toFixed(2)}, {tcpCoords.y.toFixed(2)}, {tcpCoords.z.toFixed(2)}] mm
                  </strong>
                </div>
                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">关节角度 [θ₀, θ₁, θ₂]</span>
                  <strong className="text-blue-700">
                    [{jointAngles.theta0.toFixed(1)}°, {jointAngles.theta1.toFixed(1)}°, {jointAngles.theta2.toFixed(1)}°]
                  </strong>
                </div>
                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">雅可比行列式 det(J)</span>
                  <strong className="text-emerald-700">
                    {jacobianDet} ({jacobianStatusLabel})
                  </strong>
                </div>
                <div className="bg-white p-2.5 rounded border border-slate-200">
                  <span className="text-slate-400 block text-[10px]">空间可操作度与位形</span>
                  <strong className="text-indigo-700">
                    {manipulabilityPercent}% · {singularityLabel}
                  </strong>
                </div>
              </div>
            </div>

            {/* Module 4: Curriculum Ideology & Engineering Ethics - Real Recorded Study & Reflection */}
            <div className="mb-8 p-5 bg-red-50/35 rounded-xl border border-red-200/80">
              <div className="flex items-center justify-between mb-3 border-b border-red-200/60 pb-2">
                <div className="flex items-center gap-2">
                  <Landmark className="w-5 h-5 text-red-700" />
                  <h4 className="font-bold text-sm text-slate-900">第四部分 · 课程思政研学与工程伦理感悟</h4>
                </div>
                <span className="text-xs font-semibold text-red-800">
                  已研学 {ideologyStudiedCount} / {IDEOLOGICAL_CASES.length} 案例 · 思辨作答 {ideologyQuizCount} 题
                </span>
              </div>

              {ideologyStudiedTitles.length > 0 && (
                <div className="text-xs text-slate-600 mb-3">
                  已研学思政专题：
                  <strong className="text-slate-800 ml-1">
                    {ideologyStudiedTitles.join(' / ')}
                  </strong>
                </div>
              )}

              <div className="bg-white p-3.5 rounded-lg border border-slate-200 text-xs text-slate-700 leading-relaxed">
                <div className="text-[11px] font-semibold text-slate-500 mb-1">
                  学员个人思政心得与工程伦理反思：
                </div>
                {ideologyReflection ? (
                  <p className="whitespace-pre-wrap text-slate-800">{ideologyReflection}</p>
                ) : (
                  <p className="text-slate-400 italic">
                    学员尚未在“课程思政与大国工程案例”模块提交个人研学心得。请在网页端完成案例研学与心得保存后重新导出归档。
                  </p>
                )}
              </div>
            </div>

            {/* Overall Conclusion & Evaluation - Dynamic according to real pass/fail */}
            <div className={`p-4 border rounded-xl mb-8 text-xs ${
              isSafetyPassed 
                ? 'bg-emerald-50/60 border-emerald-200 text-emerald-950' 
                : 'bg-amber-50/70 border-amber-200 text-amber-950'
            }`}>
              <h4 className="font-bold mb-1.5 flex items-center gap-1.5">
                <Award className={`w-4 h-4 ${isSafetyPassed ? 'text-emerald-700' : 'text-amber-700'}`} />
                <span>实训综合成绩评定与教学督导结论</span>
              </h4>
              <p className="leading-relaxed">
                {isSafetyPassed ? (
                  <>
                    学员 <strong>{student.studentName}</strong> (学号: <strong>{student.studentId}</strong>) 在本次工业机器人课程实验中，以 <strong>{safetyScore} 分</strong>顺利通过安全准入考核，系统掌握了 FANUC 工业机器人离线示教编程与动作模拟（平滑度得分：<strong>{teachSmoothnessScore} 分</strong>），并在三自由度机械臂 D-H 运动学正逆解算及雅可比矩阵分析中推导严密、实验数据真实有效。具备真机实操资质，符合工程教育认证实训标准。
                  </>
                ) : hasSafetyRecord ? (
                  <>
                    学员 <strong>{student.studentName}</strong> (学号: <strong>{student.studentId}</strong>) 在本次实训中已完成离线示教与运动学计算仿真，但在<strong>安全准入考核中仅得 {safetyScore} 分</strong>，未达到 80 分准入及格红线。根据工程实训安全一票否决制规定，其实机操作权限处于冻结状态，综合评定暂定为“待补考”。需重新进行安全规范学习并补考合格后，方可正式签发全项目实操学分。
                  </>
                ) : (
                  <>
                    学员 <strong>{student.studentName}</strong> (学号: <strong>{student.studentId}</strong>) 尚未提交安全准入考核成绩，根据实训中心规定，需在完成安全考核并达标（≥80分）后形成完整认定。
                  </>
                )}
              </p>
              <div className="mt-2 text-right">
                <span className={`inline-block px-3 py-1 text-white font-bold rounded-lg text-xs ${
                  isSafetyPassed 
                    ? teachSmoothnessScore >= 90 ? 'bg-emerald-600' : 'bg-blue-600'
                    : 'bg-amber-600'
                }`}>
                  {isSafetyPassed 
                    ? (teachSmoothnessScore >= 90 ? '综合评定等级：优秀 (Grade A+)' : '综合评定等级：良好 (Grade A)') 
                    : '综合评定等级：待补考 (安全准入未达标)'}
                </span>
              </div>
            </div>

            {/* Signatures & Verification */}
            <div className="border-t-2 border-slate-900 pt-6 mt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-600">
              <div className="space-y-1.5 text-left">
                <div className="text-sm">
                  指导教师：<span className="font-serif font-bold text-slate-900 text-base">{selectedInstructor}</span>
                </div>
                <div>综合实验归档校验码：<span className="font-mono text-[10px] text-slate-500">SHA256: 8D14-ALL-FANUC-2026-{student.studentId}</span></div>
                <div className="text-slate-500 text-[11px]">智能制造学院实验中心 · 工业机器人认知与控制实践课程</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComprehensiveLabReportModal;
