import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  User, 
  Hash, 
  GraduationCap, 
  Cpu, 
  CheckCircle2, 
  X, 
  Sparkles, 
  LogIn, 
  ShieldCheck, 
  HelpCircle,
  RotateCcw
} from 'lucide-react';
import {
  StudentProfile,
  saveStoredStudent,
  INSTRUCTOR_OPTIONS,
  InstructorName,
  normalizeInstructor,
  ROBOT_MODEL_OPTIONS,
  RobotModelKey,
  normalizeRobotModel,
  getRobotModelOption
} from '../types/student';

interface StudentLoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentStudent: StudentProfile;
  onLoginSuccess: (student: StudentProfile) => void;
  promptAction?: string; // e.g. "导出准入考核成绩" or "导出动作模拟点位"
}

export const StudentLoginModal: React.FC<StudentLoginModalProps> = ({
  isOpen,
  onClose,
  currentStudent,
  onLoginSuccess,
  promptAction
}) => {
  const [studentId, setStudentId] = useState(currentStudent.studentId || '');
  const [studentName, setStudentName] = useState(currentStudent.studentName || '');
  const [className, setClassName] = useState(currentStudent.className || '智能制造工程2024级01班');
  const [robotModel, setRobotModel] = useState<RobotModelKey>(
    normalizeRobotModel(currentStudent.robotModel || currentStudent.stationId)
  );
  const [stationId, setStationId] = useState(
    currentStudent.stationId || getRobotModelOption(currentStudent.robotModel).defaultStation
  );
  const [instructor, setInstructor] = useState<InstructorName>(normalizeInstructor(currentStudent.instructor));
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const resolvedModel = normalizeRobotModel(currentStudent.robotModel || currentStudent.stationId);
      setStudentId(currentStudent.studentId || '');
      setStudentName(currentStudent.studentName || '');
      setClassName(currentStudent.className || '智能制造工程2024级01班');
      setRobotModel(resolvedModel);
      setStationId(currentStudent.stationId || getRobotModelOption(resolvedModel).defaultStation);
      setInstructor(normalizeInstructor(currentStudent.instructor));
      setErrorMsg(null);
    }
  }, [isOpen, currentStudent]);

  const handleSelectStationModel = (modelKey: RobotModelKey) => {
    setRobotModel(modelKey);
    const meta = getRobotModelOption(modelKey);
    setStationId(meta.defaultStation);
  };

  if (!isOpen) return null;

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanId = studentId.trim();
    const cleanName = studentName.trim();

    if (!cleanId) {
      setErrorMsg('请输入学生学号（如 2024080101）');
      return;
    }
    if (!cleanName) {
      setErrorMsg('请输入学生姓名（如 张明）');
      return;
    }

    const selectedModelMeta = getRobotModelOption(robotModel);
    const newProfile: StudentProfile = {
      studentId: cleanId,
      studentName: cleanName,
      className: className.trim() || '机器人工程2024级',
      stationId: stationId.trim() || selectedModelMeta.defaultStation,
      robotModel,
      instructor,
      loginTime: new Date().toLocaleString('zh-CN'),
      isLoggedIn: true
    };

    saveStoredStudent(newProfile);
    onLoginSuccess(newProfile);
    onClose();
  };

  const handleQuickFill = (
    name: string,
    id: string,
    cls: string,
    modelKey: RobotModelKey,
    station: string
  ) => {
    setStudentName(name);
    setStudentId(id);
    setClassName(cls);
    setRobotModel(modelKey);
    setStationId(station);
    setErrorMsg(null);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden flex flex-col"
        >
          {/* Header */}
          <div className="px-6 py-5 bg-gradient-to-r from-blue-700 via-indigo-700 to-slate-900 text-white relative">
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-1 rounded-full text-white/70 hover:text-white hover:bg-white/10 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="p-1.5 bg-blue-500/30 rounded-lg text-blue-200">
                <LogIn className="w-4 h-4" />
              </span>
              <span className="text-xs font-bold tracking-widest uppercase text-blue-200">
                工业机器人实验教学管理系统
              </span>
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
              学员登录与身份登记
            </h2>
            <p className="text-xs text-blue-100/80 mt-1">
              {promptAction ? `执行【${promptAction}】前，请确认您的学号与姓名以用于报告生成` : '输入学号与姓名，系统将自动绑定实验成绩与报告导出抬头'}
            </p>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Hash className="w-3.5 h-3.5 text-blue-600" />
                  学生学号 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="例如：2024080101"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm font-mono text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-blue-600" />
                  学生姓名 <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  placeholder="例如：张明"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1.5 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                班级 / 专业
              </label>
              <input
                type="text"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                placeholder="例如：智能制造2401班"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              />
            </div>

            {/* Selectable Training Station (R-0iB / LR Mate 200iD) */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-blue-600" />
                实训工位机型切换 <span className="text-red-500">*</span>
                <span className="text-[11px] font-normal text-slate-400">（支持 R-0iB 与 LR Mate 200iD 切换）</span>
              </label>
              <div className="grid grid-cols-2 gap-3 mb-2">
                {ROBOT_MODEL_OPTIONS.map((model) => {
                  const selected = robotModel === model.key;
                  return (
                    <button
                      key={model.key}
                      type="button"
                      onClick={() => handleSelectStationModel(model.key)}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        selected
                          ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                          : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-white hover:border-blue-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-bold text-xs sm:text-sm font-mono">{model.code}</span>
                        {selected && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      </div>
                      <div className={`text-[11px] mt-1 font-mono ${selected ? 'text-slate-300' : 'text-slate-500'}`}>
                        臂展 {model.reach} · 负载 {model.payload}
                      </div>
                    </button>
                  );
                })}
              </div>
              <input
                type="text"
                value={stationId}
                onChange={(e) => setStationId(e.target.value)}
                placeholder="可补充工位编号，如：R-0iB 实训工位-01"
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
              />
            </div>

            {/* Selectable Instructor */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-blue-600" />
                指导教师 <span className="text-red-500">*</span>
                <span className="text-[11px] font-normal text-slate-400">（任选一位，自动同步至各类 PDF 实验报告）</span>
              </label>
              <div className="grid grid-cols-2 gap-3">
                {INSTRUCTOR_OPTIONS.map((name) => {
                  const selected = instructor === name;
                  return (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setInstructor(name)}
                      className={`px-4 py-2.5 rounded-xl border text-sm font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                        selected
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-white hover:border-blue-300'
                      }`}
                    >
                      {selected && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                      <span>{name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quick Presets */}
            <div className="pt-2">
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>快速填入测试学员账号</span>
                <span className="text-[10px] text-slate-400 font-normal">点击即填充</span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    handleQuickFill('张明', '2024080101', '智能制造工程2401班', 'LR_MATE_200ID', 'LR Mate 200iD 实训工位')
                  }
                  className="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium border border-blue-200/60 transition cursor-pointer"
                >
                  张明 (LR Mate 200iD)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleQuickFill('李华', '2024080102', '机器人工程2402班', 'R_0IB', 'R-0iB 实训工位')
                  }
                  className="px-2.5 py-1.5 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-medium border border-indigo-200/60 transition cursor-pointer"
                >
                  李华 (R-0iB)
                </button>
                <button
                  type="button"
                  onClick={() =>
                    handleQuickFill('王强', '2024080103', '机械电子工程2401班', 'LR_MATE_200ID', 'LR Mate 200iD 实训工位-03')
                  }
                  className="px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium border border-slate-300 transition cursor-pointer"
                >
                  王强 (2024080103)
                </button>
              </div>
            </div>

            {/* Security Notice */}
            <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl flex items-start gap-2.5 text-xs text-amber-900">
              <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p className="leading-relaxed">
                身份验证成功后，导出的<strong>准入考核成绩单</strong>、<strong>示教动作模拟点位表</strong>与<strong>运动学分析 PDF</strong>将自动盖印防伪标识与您的专属学号。
              </p>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              >
                取消
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition shadow-md shadow-blue-600/20 flex items-center gap-1.5 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>确认登记 / 保存并登录</span>
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default StudentLoginModal;
