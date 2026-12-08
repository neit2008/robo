import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'motion/react';
import { 
  Bot, 
  Code2, 
  Cpu, 
  Wrench, 
  Cuboid, 
  Terminal, 
  ChevronRight, 
  Activity, 
  Monitor, 
  ShieldCheck, 
  BookOpen,
  FileDown,
  User,
  Hash,
  GraduationCap,
  Sparkles,
  Compass,
  FileText,
  CheckCircle2,
  LogIn,
  Layers,
  Award,
  Download,
  Landmark
} from 'lucide-react';
import RobotArmSimulator, { DHParam } from './components/RobotArmSimulator';
import RoboguideSimulator from './components/RoboguideSimulator';
import RoboguideKnowledge from './components/RoboguideKnowledge';
import LabSafetyQuiz from './components/LabSafetyQuiz';
import IdeologicalCasesSection from './components/IdeologicalCasesSection';
import LRMateSpecsModal from './components/LRMateSpecsModal';
import StudentLoginModal from './components/StudentLoginModal';
import SafetyExamReportModal from './components/SafetyExamReportModal';
import TeachPointsReportModal from './components/TeachPointsReportModal';
import ComprehensiveLabReportModal from './components/ComprehensiveLabReportModal';
import DesktopDownloadModal from './components/DesktopDownloadModal';
import { RobotKinematicsReportModal, KinematicsReportData } from './components/RobotKinematicsReportModal';
import {
  StudentProfile,
  getStoredStudent,
  saveStoredStudent,
  INSTRUCTOR_OPTIONS,
  InstructorName,
  normalizeInstructor,
  ROBOT_MODEL_OPTIONS,
  RobotModelKey,
  normalizeRobotModel,
  getRobotModelOption
} from './types/student';
import { getKinematicsRecord } from './types/labRecords';

function FeatureCard({ icon: Icon, title, description }: { icon: any, title: string, description: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="bg-white p-5 rounded-lg border border-slate-200 hover:border-blue-300 transition-colors group flex flex-col"
    >
      <div className="flex items-center gap-3 mb-3">
        <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded flex items-center justify-center shrink-0">
          <Icon className="w-4 h-4" />
        </div>
        <h3 className="text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{title}</h3>
      </div>
      <p className="text-slate-500 leading-relaxed text-xs">
        {description}
      </p>
    </motion.div>
  );
}

// Standard calibrated kinematics data for top bar instant PDF export
const defaultKinematicsData: KinematicsReportData = {
  robotModel: 'FANUC LR Mate 200iD/4S (紧凑短臂型)',
  presetName: '灵巧最优工作位姿 (θ₂ = -45°)',
  dhParams: [
    { theta: 0, d: 0, a: 0, alpha: 90 },
    { theta: 45, d: 0, a: 150, alpha: 0 },
    { theta: -45, d: 0, a: 140, alpha: 0 },
  ],
  jointAngles: { theta0: 0, theta1: 45, theta2: -45 },
  tcp: {
    x: 205.06,
    y: 0.0,
    z: 205.06,
    roll: 0.0,
    pitch: 0.0,
    yaw: 0.0,
  },
  T3: [
    [0.707, -0.707, 0, 205.06],
    [0, 0, -1, 0],
    [0.707, 0.707, 0, 205.06],
    [0, 0, 0, 1]
  ],
  jacobian: {
    matrix: [
      [0, -145.0, -98.99],
      [205.06, 0, 0],
      [205.06, 145.0, 98.99]
    ],
    det: 2970425,
    manipulability: 0.707,
    manipulabilityPercent: 71,
    status: 'normal',
    statusLabel: '各向同性良好 · 无奇异',
    singularityType: '无奇异位形 (Det ≠ 0)',
    lostDofDescription: '机械臂处于灵巧工作区，各关节角速度与末端线速度映射良态。',
    physicalExplanation: '大臂与小臂保持45°夹角，远离物理死点与边界展开位形。'
  },
  maxReach: 290,
};

export default function App() {
  const [isSpecsOpen, setIsSpecsOpen] = useState(false);
  const [student, setStudent] = useState<StudentProfile>(getStoredStudent());
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [loginPromptAction, setLoginPromptAction] = useState<string | undefined>(undefined);

  // PDF Export Modals
  const [isSafetyExportOpen, setIsSafetyExportOpen] = useState(false);
  const [isTeachPointsExportOpen, setIsTeachPointsExportOpen] = useState(false);
  const [isKinematicsExportOpen, setIsKinematicsExportOpen] = useState(false);
  const [isComprehensiveExportOpen, setIsComprehensiveExportOpen] = useState(false);
  const [isDesktopDownloadOpen, setIsDesktopDownloadOpen] = useState(false);

  // Compute live kinematics data for PDF report if user manipulated the arm
  const kinematicsData = useMemo<KinematicsReportData>(() => {
    const rec = getKinematicsRecord();
    if (rec && rec.dhParams && rec.dhParams.length >= 3) {
      return {
        robotModel: rec.robotModel || defaultKinematicsData.robotModel,
        presetName: rec.presetName || defaultKinematicsData.presetName,
        dhParams: [rec.dhParams[0], rec.dhParams[1], rec.dhParams[2]] as [DHParam, DHParam, DHParam],
        jointAngles: rec.jointAngles,
        tcp: {
          x: rec.tcp.x,
          y: rec.tcp.y,
          z: rec.tcp.z,
          roll: rec.tcp.roll ?? 0,
          pitch: rec.tcp.pitch ?? 0,
          yaw: rec.tcp.yaw ?? 0
        },
        T3: rec.T3 || defaultKinematicsData.T3,
        jacobian: {
          matrix: rec.jacobian.matrix,
          det: rec.jacobian.det,
          manipulability: rec.jacobian.manipulability,
          manipulabilityPercent: rec.jacobian.manipulabilityPercent,
          status: rec.jacobian.status,
          statusLabel: rec.jacobian.statusLabel,
          singularityType: rec.jacobian.singularityType,
          lostDofDescription: rec.jacobian.lostDofDescription,
          physicalExplanation: rec.jacobian.physicalExplanation
        },
        maxReach: rec.maxReach ?? defaultKinematicsData.maxReach
      };
    }
    return defaultKinematicsData;
  }, [isKinematicsExportOpen]);

  useEffect(() => {
    setStudent(getStoredStudent());
  }, []);

  const handleTriggerExport = (type: 'safety' | 'teach' | 'kinematics' | 'comprehensive') => {
    if (!student.isLoggedIn || !student.studentId || !student.studentName) {
      const actionName = 
        type === 'safety' ? '导出准入考核成绩' :
        type === 'teach' ? '导出动作模拟点位' :
        type === 'kinematics' ? '导出运动学分析' : '导出综合实训全报告';
      setLoginPromptAction(actionName);
      setIsLoginModalOpen(true);
      return;
    }

    if (type === 'safety') setIsSafetyExportOpen(true);
    if (type === 'teach') setIsTeachPointsExportOpen(true);
    if (type === 'kinematics') setIsKinematicsExportOpen(true);
    if (type === 'comprehensive') setIsComprehensiveExportOpen(true);
  };

  const handleLoginSuccess = (newProfile: StudentProfile) => {
    setStudent(newProfile);
    // If user clicked export before logging in, proceed with opening the requested export modal
    if (loginPromptAction) {
      if (loginPromptAction.includes('准入')) setIsSafetyExportOpen(true);
      else if (loginPromptAction.includes('点位')) setIsTeachPointsExportOpen(true);
      else if (loginPromptAction.includes('运动学')) setIsKinematicsExportOpen(true);
      else if (loginPromptAction.includes('综合')) setIsComprehensiveExportOpen(true);
      setLoginPromptAction(undefined);
    }
  };

  const handleInstructorChange = (instructor: InstructorName) => {
    setStudent((prev) => {
      const updated: StudentProfile = { ...prev, instructor };
      saveStoredStudent(updated);
      return updated;
    });
  };

  const activeRobotModel: RobotModelKey = normalizeRobotModel(student.robotModel || student.stationId);
  const activeRobotMeta = getRobotModelOption(activeRobotModel);

  const handleRobotModelChange = (modelKey: RobotModelKey) => {
    const meta = getRobotModelOption(modelKey);
    setStudent((prev) => {
      const updated: StudentProfile = {
        ...prev,
        robotModel: modelKey,
        stationId: meta.defaultStation
      };
      saveStoredStudent(updated);
      return updated;
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-200 z-50 px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center text-white font-bold shadow-sm shadow-blue-500/20">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold text-slate-900 leading-tight">工业机器人虚拟仿真实验平台</h1>
            <p className="text-[9px] sm:text-[10px] text-slate-500 font-bold tracking-widest uppercase">Industrial Robotics Simulation & Control Lab</p>
          </div>
        </div>

        <div className="flex items-center gap-3 xl:gap-5">
          {/* Status Badges */}
          <div className="hidden 2xl:flex items-center gap-3 text-sm">
            <span className="px-2 py-0.5 bg-green-100 text-green-700 text-[10px] font-bold tracking-wide rounded-full">● 模拟示教系统就绪 ({activeRobotMeta.code})</span>
            <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-bold tracking-wide rounded-full">● MATLAB Toolbox 就绪</span>
          </div>
          <div className="hidden 2xl:block h-6 w-[1px] bg-slate-200"></div>

          {/* Quick Navigation Links */}
          <div className="hidden lg:flex items-center gap-3 xl:gap-4 text-xs font-bold text-slate-600 uppercase tracking-wider">
            <a href="#safety" className="hover:text-blue-600 transition-colors text-amber-700 font-bold whitespace-nowrap shrink-0">安全准入</a>
            <a href="#ideology" className="hover:text-red-800 transition-colors text-red-700 font-bold whitespace-nowrap shrink-0">课程思政</a>
            <a href="#theory" className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0">核心模块</a>
            <a href="#roboguide" className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0">机器人示教</a>
            <a href="#matlab" className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0">三自由度运动学</a>
            <button 
              onClick={() => setIsSpecsOpen(true)}
              className="hover:text-blue-600 transition-colors text-blue-700 font-bold flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>双机型规格手册</span>
            </button>
          </div>

          <div className="h-6 w-[1px] bg-slate-200 hidden sm:block"></div>

          {/* Student Profile & Login Badge in Header */}
          <button
            onClick={() => {
              setLoginPromptAction(undefined);
              setIsLoginModalOpen(true);
            }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-slate-200 hover:border-blue-400 bg-slate-50 hover:bg-blue-50/60 transition cursor-pointer group"
            title="点击切换/录入学号与姓名"
          >
            <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs font-bold shadow-xs">
              {student.studentName ? student.studentName.slice(0, 1) : <User className="w-3.5 h-3.5" />}
            </div>
            <div className="text-left text-xs">
              <div className="font-bold text-slate-800 leading-tight group-hover:text-blue-700 flex items-center gap-1">
                <span>{student.studentName || '未登录学员'}</span>
                <span className="text-[10px] font-mono text-blue-600 hidden sm:inline">({student.studentId || '录入学号'})</span>
              </div>
              <div className="text-[9px] text-slate-400 leading-none mt-0.5">
                {student.isLoggedIn ? '点击切换身份' : '点击登录登记'}
              </div>
            </div>
          </button>
        </div>
      </header>

      {/* 页面上方核心操作栏：按姓名学号导出准入考核的成绩，动作模拟的点位，运动学分析的 PDF 键 */}
      <section className="pt-16 bg-gradient-to-r from-slate-900 via-slate-950 to-blue-950 text-white border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-3.5">
            {/* 左侧：学员信息卡片 */}
            <div className="flex items-center justify-between w-full lg:w-auto gap-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/20 border border-blue-400/40 text-blue-300 flex items-center justify-center font-bold text-sm shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white text-sm tracking-tight">{student.studentName}</span>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-400/30">
                      学号: {student.studentId}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 flex flex-wrap items-center gap-2 mt-0.5">
                    <span>{student.className || '智能制造工程'}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <span className="text-slate-400">实训工位:</span>
                      {ROBOT_MODEL_OPTIONS.map((model) => {
                        const active = activeRobotModel === model.key;
                        return (
                          <button
                            key={model.key}
                            type="button"
                            onClick={() => handleRobotModelChange(model.key)}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold transition cursor-pointer ${
                              active
                                ? 'bg-emerald-500 text-slate-950'
                                : 'bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white'
                            }`}
                            title={`切换实训工位为 ${model.defaultStation}`}
                          >
                            {model.code}
                          </button>
                        );
                      })}
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <span className="text-slate-400">指导教师:</span>
                      {INSTRUCTOR_OPTIONS.map((name) => {
                        const active = normalizeInstructor(student.instructor) === name;
                        return (
                          <button
                            key={name}
                            type="button"
                            onClick={() => handleInstructorChange(name)}
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold transition cursor-pointer ${
                              active
                                ? 'bg-blue-500 text-white'
                                : 'bg-white/10 text-slate-300 hover:bg-white/20 hover:text-white'
                            }`}
                            title={`切换指导教师为 ${name}`}
                          >
                            {name}
                          </button>
                        );
                      })}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setLoginPromptAction(undefined);
                  setIsLoginModalOpen(true);
                }}
                className="px-2.5 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-medium border border-white/15 transition flex items-center gap-1 cursor-pointer shrink-0"
              >
                <LogIn className="w-3.5 h-3.5 text-blue-300" />
                <span>{student.isLoggedIn ? '修改/重新登录' : '登录登记'}</span>
              </button>
            </div>

            {/* 右侧：按照姓名学号导出准入考核的成绩，动作模拟的点位，运动学分析的 PDF 的键 */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5 w-full lg:w-auto justify-start lg:justify-end">
              <span className="text-[11px] font-bold text-blue-300/80 uppercase tracking-wider hidden xl:inline mr-1">
                按姓名学号导出 PDF：
              </span>

              {/* 键 1: 导出准入考核的成绩 (PDF) */}
              <button
                onClick={() => handleTriggerExport('safety')}
                className="px-3.5 py-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/30 text-amber-200 hover:text-white border border-amber-500/40 hover:border-amber-400 transition text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm group"
                title="按当前学生姓名与学号导出安全准入考核成绩单与合格证明 PDF"
              >
                <ShieldCheck className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
                <span>导出准入考核成绩 (PDF)</span>
              </button>

              {/* 键 2: 导出动作模拟的点位 (PDF) */}
              <button
                onClick={() => handleTriggerExport('teach')}
                className="px-3.5 py-2 rounded-xl bg-blue-500/15 hover:bg-blue-500/30 text-blue-200 hover:text-white border border-blue-500/40 hover:border-blue-400 transition text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm group"
                title="按当前学生姓名与学号导出 FANUC 工业机器人离线示教与动作模拟点位记录 PDF"
              >
                <Compass className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
                <span>导出动作模拟点位 (PDF)</span>
              </button>

              {/* 键 3: 导出运动学分析 (PDF) */}
              <button
                onClick={() => handleTriggerExport('kinematics')}
                className="px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/30 text-cyan-200 hover:text-white border border-cyan-500/40 hover:border-cyan-400 transition text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm group"
                title="按当前学生姓名与学号导出三自由度机械臂 D-H 运动学与雅可比计算分析 PDF"
              >
                <Activity className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
                <span>导出运动学分析 (PDF)</span>
              </button>

              {/* 键 4: 综合实验全报告 (PDF) */}
              <button
                onClick={() => handleTriggerExport('comprehensive')}
                className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white border border-indigo-400/50 transition text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-md shadow-indigo-950 group"
                title="打包汇总安全准入、示教点位、运动学分析与课程思政，生成综合实验全卷 PDF"
              >
                <FileDown className="w-4 h-4 text-white group-hover:translate-y-0.5 transition-transform" />
                <span className="hidden sm:inline">综合实验全报告</span>
                <span className="sm:hidden">全报告</span>
              </button>

              {/* 键 5: Windows 桌面端下载 */}
              <button
                onClick={() => setIsDesktopDownloadOpen(true)}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-100 border border-white/15 transition text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                title="下载 Windows 桌面离线便携包或一键安装桌面应用"
              >
                <Download className="w-3.5 h-3.5 text-emerald-300" />
                <span>下载桌面版</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Hero Section */}
      <section className="pt-16 pb-16 px-6">
        <div className="max-w-7xl mx-auto text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl lg:text-6xl font-bold text-slate-900 tracking-tight leading-tight mb-6"
          >
            工业机器人认知与控制 <br className="hidden md:block" />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-teal-500">
              虚拟仿真实验平台
            </span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="max-w-4xl mx-auto text-lg text-slate-600 mb-10 leading-relaxed"
          >
            本课程理论性与实践性强，概念抽象且紧密联系工程实践。为突破实验学时、设备限制与极端工况安全考量，
            平台深度整合了 <strong className="text-slate-800 font-semibold uppercase tracking-tight">Roboguide</strong> 与 <strong className="text-slate-800 font-semibold uppercase tracking-tight">Matlab</strong> 仿真软件所需基础知识，请同学们进行学习。
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            {/* 点击后跳转至 FANUC 工业机器人模拟示教工作站 */}
            <a 
              href="#roboguide"
              className="px-6 py-2.5 bg-blue-600 text-white text-sm font-bold rounded hover:bg-blue-700 transition flex items-center gap-2 shadow-sm shadow-blue-500/20 cursor-pointer"
            >
              进入虚拟实验室
              <ChevronRight className="w-4 h-4" />
            </a>
            <a 
              href="#safety"
              className="px-6 py-2.5 bg-white text-slate-700 text-sm font-bold rounded border border-slate-200 hover:bg-slate-50 transition border-b-2 hover:border-b-blue-300 flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-amber-600" />
              安全准入学习与考核
            </a>
            <a 
              href="#ideology"
              className="px-6 py-2.5 bg-white text-red-800 text-sm font-bold rounded border border-red-200 hover:bg-red-50 transition flex items-center gap-2"
            >
              <Landmark className="w-4 h-4 text-red-700" />
              课程思政案例
            </a>
            <button
              onClick={() => handleTriggerExport('comprehensive')}
              className="px-6 py-2.5 bg-slate-900 text-white text-sm font-bold rounded hover:bg-slate-800 transition flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <FileDown className="w-4 h-4 text-blue-400" />
              导出按姓名学号实训报告
            </button>
          </motion.div>
        </div>
      </section>

      {/* 模块 1: 安全准入学习 (置于网页最上方第一模块) */}
      <section className="py-20 px-6 bg-slate-100 border-y border-slate-200" id="safety">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center px-3 py-1 text-[10px] font-bold text-amber-700 bg-amber-50 rounded mb-4 tracking-widest uppercase border border-amber-200 gap-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              实验室入馆考评系统 · 必修门禁
            </div>
            <h2 className="text-3xl font-bold text-slate-900 mb-4">安全准入学习</h2>
            <p className="text-slate-600 max-w-2xl mx-auto leading-relaxed">
              在进入真实的 FANUC 机器人工作站与开展上机操作前，每位同学必须通过实验室安全知识考评。
              系统掌握紧急停止按钮、三段式使能开关、安全光栅以及机器人动作包络防护规程。
            </p>
          </div>
          
          <LabSafetyQuiz student={student} />
        </div>
      </section>

      {/* 模块 2: 工业机器人课程思政与大国工程案例 */}
      <IdeologicalCasesSection
        student={student}
        onRequestLogin={() => {
          setLoginPromptAction(undefined);
          setIsLoginModalOpen(true);
        }}
      />

      {/* 模块 3: 工业机器人实践教学核心模块 */}
      <section className="py-20 px-6 bg-white border-b border-slate-200" id="theory">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">工业机器人实践教学核心模块</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              实验内容涵盖运动学、动力学和轨迹规划，以三、六自由度工业机器人为例开展专业工程实践。
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard 
              icon={Bot}
              title="机器人示教学习"
              description="掌握工业机器人手动示教与离线编程基础，通过虚拟示教器 (iPendant) 进行各关节及笛卡尔坐标系的移动操作、点位记录与运动指令调试。"
            />
            <FeatureCard 
              icon={Activity}
              title="运动学与轨迹规划"
              description="学生可以直观地了解机器人各关节变量与末端执行器位置与姿态之间的数学映射关系，实现平滑稳定的空间轨迹规划试验。"
            />
            <FeatureCard 
              icon={Cpu}
              title="机器人动力学分析"
              description="深入研究力、扭矩与运动之间的关系，建立基于拉格朗日法或牛顿-欧拉法的动态模型，为控制算法提供物理支撑。"
            />
            <FeatureCard 
              icon={Terminal}
              title="MATLAB 计算验证"
              description="借助 MATLAB 强大的数值计算能力与 Robotics System Toolbox，深度解析驱动扭矩、惯量匹配等核心动力学参数。"
            />
          </div>
        </div>
      </section>

      {/* 模块 3: FANUC 工业机器人模拟示教工作站 */}
      <section className="py-24 px-6 bg-white border-b border-slate-200" id="roboguide">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center px-2.5 py-1 text-[10px] font-bold text-blue-700 bg-blue-50 rounded mb-4 tracking-widest uppercase border border-blue-200">
              FANUC 工业机器人模拟示教工作站 ({activeRobotMeta.fullName})
            </div>
            <h2 className="text-3xl font-bold text-slate-900 mb-4">掌握工业级示教编程与动作模拟</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">
              基于六轴工业机器人运动学模型与虚拟示教器 (iPendant) 系统，支持 LR Mate 200iD 与 R-0iB 双教学机型切换，开展点位示教、空间坐标切换、轨迹录制与离线编程演练。
            </p>
          </div>
          
          {/* 虚拟示教器模拟器 */}
          <RoboguideSimulator />

          {/* 实验标配双教学机型规格卡片 (支持 R-0iB 与 LR Mate 200iD 切换) */}
          <div className="my-10 rounded-2xl bg-gradient-to-r from-blue-900 via-slate-900 to-indigo-950 border border-blue-700/60 text-white p-6 sm:p-8 relative overflow-hidden group shadow-xl">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity pointer-events-none">
              <Wrench className="w-48 h-48" />
            </div>
            <div className="relative z-10 max-w-4xl">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="text-xs font-bold text-blue-300 tracking-wide">
                  实验标配教学机型 · 支持双机型切换与完整参数手册查阅
                </div>
                <div className="inline-flex items-center gap-1 p-1 bg-slate-950/60 rounded-xl border border-white/15">
                  {ROBOT_MODEL_OPTIONS.map((model) => {
                    const isSelected = activeRobotModel === model.key;
                    return (
                      <button
                        key={model.key}
                        type="button"
                        onClick={() => handleRobotModelChange(model.key)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold font-mono transition cursor-pointer whitespace-nowrap ${
                          isSelected
                            ? model.key === 'R_0IB'
                              ? 'bg-blue-500 text-white shadow-sm'
                              : 'bg-amber-400 text-slate-950 shadow-sm'
                            : 'text-slate-300 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        {model.code}
                      </button>
                    );
                  })}
                </div>
              </div>

              <h3 className="text-xl sm:text-2xl font-bold mb-2.5 tracking-tight text-white">
                {activeRobotMeta.fullName}
              </h3>
              <p className="text-blue-100/90 mb-6 text-sm leading-relaxed max-w-3xl">
                {activeRobotMeta.summary}
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  onClick={() => setIsSpecsOpen(true)}
                  className="text-xs font-bold text-white bg-blue-600 hover:bg-blue-500 px-4 py-2.5 rounded-xl border border-blue-400/40 transition backdrop-blur-sm cursor-pointer flex items-center gap-2 shadow-md shadow-blue-900/40 whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>查看 {activeRobotMeta.code} 完整设备规格 & 参数手册 →</span>
                </button>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-mono tabular-nums text-blue-100/90 bg-slate-950/45 px-3.5 py-2 rounded-xl border border-white/10">
                  <span>臂展: {activeRobotMeta.reach}</span>
                  <span aria-hidden="true">·</span>
                  <span>负载: {activeRobotMeta.payload}</span>
                  <span aria-hidden="true">·</span>
                  <span>重复定位精度: {activeRobotMeta.repeatability}</span>
                  <span aria-hidden="true">·</span>
                  <span>本体自重: {activeRobotMeta.weight}</span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Roboguide Theoretical Knowledge & Operational Manual (FANUC 核心基础知识手册) */}
          <RoboguideKnowledge />

          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <h4 className="font-bold text-slate-800 text-sm mb-1">离线示教编程</h4>
              <p className="text-xs text-slate-500">在虚拟示教器上通过 Joint 空间进行坐标点位示教。</p>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <h4 className="font-bold text-slate-800 text-sm mb-1">仿真循环检测</h4>
              <p className="text-xs text-slate-500">实时计算仿真步长与循环开销，优化程序逻辑。</p>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
              <h4 className="font-bold text-slate-800 text-sm mb-1">碰撞干涉分析</h4>
              <p className="text-xs text-slate-500">预演极端工况下的机械结构接触，确保真机安全。</p>
            </div>
          </div>
        </div>
      </section>

      {/* 模块 4: 三自由度机械臂正逆运动学分析 */}
      <section className="py-20 px-4 sm:px-6 bg-slate-50 border-t border-slate-200" id="matlab">
        <div className="max-w-7xl mx-auto">
          {/* Section Header Banner */}
          <div className="mb-8">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-blue-700 bg-blue-100/70 rounded-full border border-blue-200">
                <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse"></span>
                MATLAB Robotics System Toolbox 模拟
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-bold text-indigo-700 bg-indigo-100/70 rounded-full border border-indigo-200">
                ✨ 支持双 D-H 轨迹叠加对比模式
              </span>
            </div>
            
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="max-w-3xl">
                <h2 className="text-3xl font-bold text-slate-900 tracking-tight mb-2">
                  三自由度机械臂正逆运动学分析
                </h2>
              </div>

              {/* Quick Feature Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs text-slate-700 font-medium">
                <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-xs">
                  <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0"></div>
                  <span>D-H 参数矩阵</span>
                </div>
                <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-xs">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></div>
                  <span>正逆运动学解析</span>
                </div>
                <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-xs">
                  <div className="w-2 h-2 rounded-full bg-purple-500 shrink-0"></div>
                  <span>雅可比与奇异位形</span>
                </div>
                <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-lg border border-slate-200 shadow-xs">
                  <div className="w-2 h-2 rounded-full bg-amber-500 shrink-0"></div>
                  <span>双轨迹对比分析</span>
                </div>
              </div>
            </div>
          </div>

          {/* Full-Width Robot Arm Simulator Workspace */}
          <div className="w-full">
            <RobotArmSimulator student={student} />
          </div>
        </div>
      </section>

      {/* Footer Status Bar */}
      <footer className="h-12 bg-slate-800 text-white flex flex-col md:flex-row items-center justify-between px-6 text-[10px] mt-0">
        <div className="flex gap-4 items-center">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500"></span> 系统正常运行</span>
          <span className="text-slate-400">坐标系: Base Frame (World)</span>
          <span className="text-slate-400 hidden sm:inline">| 当前操作学员: {student.studentName} ({student.studentId})</span>
        </div>
        <div className="flex gap-4 mt-2 md:mt-0">
          <span>仿真步长: 0.001s</span>
          <span className="text-blue-400">求解器: ode45</span>
          <span className="opacity-50">© 2026 工业机器人教学实验室</span>
        </div>
      </footer>

      {/* Student Login & Profile Registration Modal */}
      <StudentLoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        currentStudent={student}
        onLoginSuccess={handleLoginSuccess}
        promptAction={loginPromptAction}
      />

      {/* Safety Exam Report PDF Modal */}
      <SafetyExamReportModal
        isOpen={isSafetyExportOpen}
        onClose={() => setIsSafetyExportOpen(false)}
        student={student}
        onInstructorChange={handleInstructorChange}
      />

      {/* Robot Teaching Points PDF Modal */}
      <TeachPointsReportModal
        isOpen={isTeachPointsExportOpen}
        onClose={() => setIsTeachPointsExportOpen(false)}
        student={student}
        onInstructorChange={handleInstructorChange}
      />

      {/* Robot Kinematics Analysis PDF Modal */}
      <RobotKinematicsReportModal
        isOpen={isKinematicsExportOpen}
        onClose={() => setIsKinematicsExportOpen(false)}
        data={kinematicsData}
        initialStudentName={student.studentName}
        initialStudentId={student.studentId}
        initialLabGroup={student.stationId}
        initialInstructor={normalizeInstructor(student.instructor)}
        onInstructorChange={handleInstructorChange}
      />

      {/* Comprehensive Experiment Report PDF Modal */}
      <ComprehensiveLabReportModal
        isOpen={isComprehensiveExportOpen}
        onClose={() => setIsComprehensiveExportOpen(false)}
        student={student}
        onInstructorChange={handleInstructorChange}
      />

      {/* Global Dual-Model Specifications & Technical Manual Modal (LR Mate 200iD / R-0iB) */}
      <LRMateSpecsModal 
        isOpen={isSpecsOpen} 
        onClose={() => setIsSpecsOpen(false)}
        selectedModel={activeRobotModel}
        onSelectModel={handleRobotModelChange}
      />

      {/* Desktop Offline Package Download Modal */}
      <DesktopDownloadModal
        isOpen={isDesktopDownloadOpen}
        onClose={() => setIsDesktopDownloadOpen(false)}
      />
    </div>
  );
}
