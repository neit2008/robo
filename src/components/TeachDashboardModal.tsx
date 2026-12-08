import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  Gauge,
  Activity,
  CheckCircle2,
  TrendingUp,
  Layers,
  Play,
  Pause,
  SkipForward,
  RotateCcw,
  Plus,
  Trash2,
  Compass,
  AlertCircle,
  Sparkles,
  Award,
  ChevronRight,
  Sliders,
  Check,
  Zap,
  Info
} from 'lucide-react';

export interface WaypointItem {
  id: string;
  label: string;
  desc: string;
  joints: number[];
  code: string;
  motionType: 'J' | 'L';
  speed: string;
  termination: 'FINE' | 'CNT50' | 'CNT100';
}

export interface SmoothnessAnalysis {
  score: number;
  grade: 'S' | 'A' | 'B' | 'C';
  gradeText: string;
  maxJointDelta: number;
  maxDeltaJointIndex: number;
  avgJointDelta: number;
  jerkRms: number;
  cntBonus: number;
  recommendations: string[];
}

interface TeachDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  // Dashboard Metrics
  taskCompletionPct: number;
  waypoints: WaypointItem[];
  currentStep: number;
  smoothness: SmoothnessAnalysis;
  currentJoints: number[];
  // Interactive Handlers
  onStepProgram: () => void;
  onRunAutoTask: () => void;
  onPauseAutoTask: () => void;
  onResetTask: () => void;
  isAutoRunning: boolean;
  onTeachCurrentPose: (desc?: string) => void;
  onDeleteWaypoint: (index: number) => void;
  onSelectWaypoint: (index: number) => void;
  onResetDefaultWaypoints: () => void;
  onLoadPresetTask: (taskType: 'pick_place' | 'dispensing' | 'palletizing') => void;
  activeTaskName: string;
}

export const TeachDashboardModal: React.FC<TeachDashboardModalProps> = ({
  isOpen,
  onClose,
  taskCompletionPct,
  waypoints,
  currentStep,
  smoothness,
  currentJoints,
  onStepProgram,
  onRunAutoTask,
  onPauseAutoTask,
  onResetTask,
  isAutoRunning,
  onTeachCurrentPose,
  onDeleteWaypoint,
  onSelectWaypoint,
  onResetDefaultWaypoints,
  onLoadPresetTask,
  activeTaskName
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'waypoints' | 'smoothness'>('overview');
  const [newPointDesc, setNewPointDesc] = useState('自定义示教工作点');

  if (!isOpen) return null;

  const getScoreColor = (score: number) => {
    if (score >= 90) return { text: 'text-emerald-400', bg: 'bg-emerald-500/20', border: 'border-emerald-500/40', ring: '#10b981' };
    if (score >= 80) return { text: 'text-cyan-400', bg: 'bg-cyan-500/20', border: 'border-cyan-500/40', ring: '#06b6d4' };
    if (score >= 65) return { text: 'text-amber-400', bg: 'bg-amber-500/20', border: 'border-amber-500/40', ring: '#f59e0b' };
    return { text: 'text-red-400', bg: 'bg-red-500/20', border: 'border-red-500/40', ring: '#ef4444' };
  };

  const scoreTheme = getScoreColor(smoothness.score);

  // Categorize defined points
  const jointPointsCount = waypoints.filter(w => w.motionType === 'J').length;
  const linearPointsCount = waypoints.filter(w => w.motionType === 'L').length;
  const cntPointsCount = waypoints.filter(w => w.termination.startsWith('CNT')).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 15 }}
        className="w-full max-w-4xl bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 bg-slate-950/70 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-blue-600 to-cyan-600 rounded-xl shadow-lg shadow-blue-500/20">
              <Gauge className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-wide">
                  离线示教编程任务与路径平滑度可视化仪表盘
                </h2>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-mono bg-blue-500/20 border border-blue-400/30 text-blue-300">
                  ROBOGUIDE HUD v2.5
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                实时监控当前示教任务推进进度、空间示教点位定义分布及多轴轨迹动力学平滑度评分
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 3 Core KPI Metric Cards */}
        <div className="p-5 border-b border-slate-800/80 bg-slate-950/40 grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {/* KPI 1: 示教任务完成百分比 */}
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 to-slate-950 p-4 rounded-xl border border-slate-800 hover:border-blue-500/40 transition-all shadow-md group">
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-blue-500/20 text-blue-400 rounded-lg">
                  <Activity className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-300">离线示教任务完成度</span>
              </div>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-semibold ${
                taskCompletionPct === 100 
                  ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' 
                  : isAutoRunning 
                  ? 'bg-blue-500/20 text-blue-400 border border-blue-500/40 animate-pulse'
                  : 'bg-slate-800 text-slate-400'
              }`}>
                {taskCompletionPct === 100 ? '已全部验证' : isAutoRunning ? '自动运行中' : '单步示教中'}
              </span>
            </div>

            <div className="flex items-baseline gap-2 my-2">
              <span className="text-3xl font-black font-mono text-white tracking-tight">
                {taskCompletionPct}%
              </span>
              <span className="text-xs text-slate-400 font-mono">
                工步: {Math.min(currentStep + 1, waypoints.length)} / {waypoints.length}
              </span>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mb-2.5">
              <div
                className={`h-full transition-all duration-300 ${
                  taskCompletionPct === 100
                    ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50'
                    : 'bg-gradient-to-r from-blue-500 to-cyan-400'
                }`}
                style={{ width: `${taskCompletionPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
              <span className="truncate max-w-[170px]" title={activeTaskName}>
                {activeTaskName}
              </span>
              <div className="flex gap-1">
                {isAutoRunning ? (
                  <button
                    onClick={onPauseAutoTask}
                    className="p-1 bg-amber-600/30 hover:bg-amber-600/50 text-amber-300 rounded text-[10px] font-mono flex items-center gap-1 px-1.5"
                    title="暂停仿真运行"
                  >
                    <Pause className="w-3 h-3" /> 暂停
                  </button>
                ) : (
                  <button
                    onClick={onRunAutoTask}
                    className="p-1 bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 rounded text-[10px] font-mono flex items-center gap-1 px-1.5"
                    title="自动连续运行示教任务"
                  >
                    <Play className="w-3 h-3" /> 试运行
                  </button>
                )}
                <button
                  onClick={onStepProgram}
                  className="p-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] font-mono flex items-center gap-1 px-1.5"
                  title="单步推进 FWD"
                >
                  <SkipForward className="w-3 h-3" /> FWD
                </button>
              </div>
            </div>
          </div>

          {/* KPI 2: 已定义的点位数量 */}
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 to-slate-950 p-4 rounded-xl border border-slate-800 hover:border-cyan-500/40 transition-all shadow-md group">
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-cyan-500/20 text-cyan-400 rounded-lg">
                  <Layers className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-300">已定义的点位数量</span>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                P[1] ~ P[{waypoints.length}]
              </span>
            </div>

            <div className="flex items-baseline gap-2 my-2">
              <span className="text-3xl font-black font-mono text-cyan-300 tracking-tight">
                {waypoints.length}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                个示教位姿点
              </span>
            </div>

            {/* Point Type Breakdown Badges */}
            <div className="flex items-center gap-1.5 mb-2.5">
              <span className="text-[10px] px-1.5 py-0.5 bg-blue-950/60 border border-blue-700/50 text-blue-300 rounded font-mono">
                J关节: {jointPointsCount}
              </span>
              <span className="text-[10px] px-1.5 py-0.5 bg-emerald-950/60 border border-emerald-700/50 text-emerald-300 rounded font-mono">
                L直线: {linearPointsCount}
              </span>
              <span className="text-[10px] px-1.5 py-0.5 bg-purple-950/60 border border-purple-700/50 text-purple-300 rounded font-mono">
                CNT过渡: {cntPointsCount}
              </span>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
              <span>当前末端姿态</span>
              <button
                onClick={() => onTeachCurrentPose(newPointDesc)}
                className="py-0.5 px-2 bg-cyan-600/30 hover:bg-cyan-600/50 border border-cyan-500/50 text-cyan-200 rounded text-[10px] font-mono flex items-center gap-1 transition-colors cursor-pointer"
                title="记录机械臂当前关节坐标为新示教点"
              >
                <Plus className="w-3 h-3" /> 示教当前点位
              </button>
            </div>
          </div>

          {/* KPI 3: 路径规划的平滑度评分 */}
          <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 to-slate-950 p-4 rounded-xl border border-slate-800 hover:border-emerald-500/40 transition-all shadow-md group">
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center gap-2">
                <div className={`p-1.5 rounded-lg ${scoreTheme.bg} ${scoreTheme.text}`}>
                  <TrendingUp className="w-4 h-4" />
                </div>
                <span className="text-xs font-bold text-slate-300">路径规划平滑度评分</span>
              </div>
              <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold ${scoreTheme.bg} ${scoreTheme.text} border ${scoreTheme.border}`}>
                {smoothness.grade} 级 · {smoothness.gradeText}
              </span>
            </div>

            <div className="flex items-baseline gap-2 my-2">
              <span className={`text-3xl font-black font-mono tracking-tight ${scoreTheme.text}`}>
                {smoothness.score}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                / 100 分
              </span>
            </div>

            {/* Smoothness Meter Bar */}
            <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden mb-2.5">
              <div
                className="h-full transition-all duration-300"
                style={{
                  width: `${smoothness.score}%`,
                  backgroundColor: scoreTheme.ring
                }}
              />
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/80">
              <span className="font-mono text-[10px]">
                Jerk: {smoothness.jerkRms.toFixed(2)} rad/s³
              </span>
              <span className="font-mono text-[10px] text-slate-300">
                最大单轴跳变: J{smoothness.maxDeltaJointIndex + 1} ({smoothness.maxJointDelta.toFixed(1)}°)
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 px-6 bg-slate-950/40">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'overview'
                ? 'border-blue-500 text-blue-400 bg-blue-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>示教任务流水与执行控制</span>
          </button>

          <button
            onClick={() => setActiveTab('waypoints')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'waypoints'
                ? 'border-cyan-500 text-cyan-400 bg-cyan-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>点位列表管理 ({waypoints.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('smoothness')}
            className={`py-3 px-4 text-xs font-bold border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'smoothness'
                ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            <span>平滑度动力学诊断与优化</span>
          </button>
        </div>

        {/* Tab Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {/* TAB 1: OVERVIEW & TASK CONTROL */}
          {activeTab === 'overview' && (
            <div className="space-y-5">
              {/* Preset Tasks Selector */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-400" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                      离线示教工程任务模板切换
                    </h3>
                  </div>
                  <span className="text-[10px] text-slate-400">选择典型工业机器人离线示教工艺</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  <button
                    onClick={() => onLoadPresetTask('pick_place')}
                    className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                      activeTaskName.includes('抓放')
                        ? 'bg-blue-600/20 border-blue-500/60 text-white shadow-sm'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-white">1. 工件抓放装配任务</span>
                      {activeTaskName.includes('抓放') && <Check className="w-3.5 h-3.5 text-blue-400" />}
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      原点待机 → 目标逼近 → 精确抓取 → 抬升过渡 → 目标料仓释放 (5点位)
                    </p>
                  </button>

                  <button
                    onClick={() => onLoadPresetTask('dispensing')}
                    className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                      activeTaskName.includes('涂胶')
                        ? 'bg-cyan-600/20 border-cyan-500/60 text-white shadow-sm'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-white">2. 空间曲面连续涂胶任务</span>
                      {activeTaskName.includes('涂胶') && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      采用 CNT100 高平滑度连续插补，四角转弯平滑过滤，避免涂胶堆料 (6点位)
                    </p>
                  </button>

                  <button
                    onClick={() => onLoadPresetTask('palletizing')}
                    className={`p-3 rounded-lg border text-left transition-all cursor-pointer ${
                      activeTaskName.includes('码垛')
                        ? 'bg-purple-600/20 border-purple-500/60 text-white shadow-sm'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-bold text-white">3. 阵列式托盘码垛示教</span>
                      {activeTaskName.includes('码垛') && <Check className="w-3.5 h-3.5 text-purple-400" />}
                    </div>
                    <p className="text-[10px] text-slate-400 leading-relaxed">
                      门型立柱轨迹升降，大负载多轴协同调优，兼顾防抖与装配节奏 (6点位)
                    </p>
                  </button>
                </div>
              </div>

              {/* Waypoint Flow Stepper */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                      示教工步执行流程与完成度实时反馈
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={onResetTask}
                      className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] font-mono flex items-center gap-1 transition cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" /> 重置工步
                    </button>
                    {isAutoRunning ? (
                      <button
                        onClick={onPauseAutoTask}
                        className="px-3 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded text-[10px] font-bold font-mono flex items-center gap-1 transition cursor-pointer"
                      >
                        <Pause className="w-3 h-3" /> 暂停运行
                      </button>
                    ) : (
                      <button
                        onClick={onRunAutoTask}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded text-[10px] font-bold font-mono flex items-center gap-1 shadow-md shadow-blue-600/30 transition cursor-pointer"
                      >
                        <Play className="w-3 h-3" /> 连续仿真运行
                      </button>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  {waypoints.map((wp, idx) => {
                    const isPassed = idx < currentStep || taskCompletionPct === 100;
                    const isCurrent = idx === currentStep && taskCompletionPct !== 100;
                    return (
                      <div
                        key={wp.id}
                        onClick={() => onSelectWaypoint(idx)}
                        className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                          isCurrent
                            ? 'bg-blue-950/40 border-blue-500 shadow-lg shadow-blue-950/40'
                            : isPassed
                            ? 'bg-emerald-950/20 border-emerald-800/40 text-slate-300'
                            : 'bg-slate-900/50 border-slate-800/70 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center font-mono text-xs font-bold ${
                            isCurrent
                              ? 'bg-blue-500 text-white animate-pulse'
                              : isPassed
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                              : 'bg-slate-800 text-slate-500'
                          }`}>
                            {isPassed ? '✓' : idx + 1}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-xs text-white">{wp.label}</span>
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-800 text-slate-400 font-mono">
                                {wp.motionType === 'J' ? '关节移动 J' : '直线插补 L'} · {wp.termination}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-0.5">{wp.desc}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right font-mono text-[10px] text-slate-400 hidden sm:block">
                            <span>[{wp.joints.join('°, ')}°]</span>
                          </div>
                          <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                            isCurrent
                              ? 'bg-blue-600 text-white'
                              : isPassed
                              ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                              : 'bg-slate-800 text-slate-500'
                          }`}>
                            {isCurrent ? '当前工步' : isPassed ? '已完成' : '待执行'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: WAYPOINTS LIST MANAGER */}
          {activeTab === 'waypoints' && (
            <div className="space-y-4">
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div>
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                    示教点位库管理 (当前已定义 {waypoints.length} 个点位)
                  </h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    你可以通过点动调整六轴姿态，并随时将当前位姿记录为新的示教编程点位
                  </p>
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <input
                    type="text"
                    value={newPointDesc}
                    onChange={(e) => setNewPointDesc(e.target.value)}
                    placeholder="点位说明备注..."
                    className="flex-1 sm:w-44 bg-slate-900 border border-slate-700 rounded px-2.5 py-1 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                  <button
                    onClick={() => {
                      onTeachCurrentPose(newPointDesc);
                    }}
                    className="px-3 py-1.5 bg-cyan-600 hover:bg-cyan-500 text-white rounded text-xs font-bold flex items-center gap-1 shadow cursor-pointer whitespace-nowrap"
                  >
                    <Plus className="w-3.5 h-3.5" /> 示教当前位姿
                  </button>
                  <button
                    onClick={onResetDefaultWaypoints}
                    className="px-2 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded text-xs transition cursor-pointer"
                    title="恢复默认示教点位"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Waypoints Table */}
              <div className="bg-slate-950/60 rounded-xl border border-slate-800 overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-900/80 text-[10px] text-slate-400 uppercase font-mono">
                      <th className="py-2.5 px-3">序号 / 标识</th>
                      <th className="py-2.5 px-3">工步描述</th>
                      <th className="py-2.5 px-3">插补方式</th>
                      <th className="py-2.5 px-3">平滑过渡</th>
                      <th className="py-2.5 px-3">各轴角度 (J1~J6)</th>
                      <th className="py-2.5 px-3 text-right">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 font-mono">
                    {waypoints.map((wp, index) => (
                      <tr 
                        key={wp.id} 
                        className={`hover:bg-slate-900/60 transition-colors ${
                          index === currentStep ? 'bg-blue-950/20' : ''
                        }`}
                      >
                        <td className="py-2.5 px-3">
                          <span className="font-bold text-white">{wp.label}</span>
                          {index === currentStep && (
                            <span className="ml-1.5 text-[9px] px-1 py-0.2 bg-blue-600 text-white rounded font-sans">当前</span>
                          )}
                        </td>
                        <td className="py-2.5 px-3 text-slate-300 font-sans">{wp.desc}</td>
                        <td className="py-2.5 px-3">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                            wp.motionType === 'J' ? 'bg-blue-500/20 text-blue-300' : 'bg-emerald-500/20 text-emerald-300'
                          }`}>
                            {wp.motionType === 'J' ? 'Joint (关节)' : 'Linear (直线)'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3">
                          <span className={`px-1.5 py-0.5 rounded text-[10px] ${
                            wp.termination === 'FINE' ? 'bg-amber-500/20 text-amber-300' : 'bg-purple-500/20 text-purple-300'
                          }`}>
                            {wp.termination}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-[10px] text-slate-400">
                          {wp.joints.map(v => v.toFixed(0) + '°').join(', ')}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => onSelectWaypoint(index)}
                              className="px-2 py-0.5 bg-blue-600/30 hover:bg-blue-600 text-blue-200 rounded text-[10px] transition cursor-pointer"
                            >
                              移至此点
                            </button>
                            {waypoints.length > 2 && (
                              <button
                                onClick={() => onDeleteWaypoint(index)}
                                className="p-1 hover:bg-red-500/20 text-slate-500 hover:text-red-400 rounded transition cursor-pointer"
                                title="删除此示教点"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Current Joint Telemetry Snapshot */}
              <div className="bg-slate-900/70 p-3 rounded-lg border border-slate-800 text-[11px] flex items-center justify-between">
                <span className="text-slate-400">当前机械臂实时关节位姿快照:</span>
                <span className="font-mono text-cyan-300">
                  {currentJoints.map((j, i) => `J${i+1}:${j.toFixed(1)}°`).join(' | ')}
                </span>
              </div>
            </div>
          )}

          {/* TAB 3: SMOOTHNESS DIAGNOSTICS & RECOMMENDATIONS */}
          {activeTab === 'smoothness' && (
            <div className="space-y-4">
              {/* Score Breakdown Banner */}
              <div className="bg-slate-950/70 p-5 rounded-xl border border-slate-800 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                <div className="text-center md:text-left border-b md:border-b-0 md:border-r border-slate-800 pb-3 md:pb-0 md:pr-4">
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 font-mono">整体平滑度总分</span>
                  <div className={`text-4xl font-black font-mono mt-1 ${scoreTheme.text}`}>
                    {smoothness.score} <span className="text-sm font-normal text-slate-400">/ 100</span>
                  </div>
                  <span className={`inline-block mt-1 text-[10px] px-2 py-0.5 rounded font-bold ${scoreTheme.bg} ${scoreTheme.text}`}>
                    等级: {smoothness.grade} ({smoothness.gradeText})
                  </span>
                </div>

                <div className="space-y-1 text-xs">
                  <span className="text-slate-400">加加速度震颤冲击 (Jerk RMS):</span>
                  <div className="font-mono font-bold text-white flex items-center gap-1.5">
                    <span>{smoothness.jerkRms.toFixed(3)} rad/s³</span>
                    <span className="text-[10px] text-emerald-400 font-normal">
                      {smoothness.jerkRms < 0.4 ? '极低冲击' : '中等冲击'}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500">评估路径导数阶跃震颤</p>
                </div>

                <div className="space-y-1 text-xs">
                  <span className="text-slate-400">最大单轴跳变角位移:</span>
                  <div className="font-mono font-bold text-cyan-300 flex items-center gap-1.5">
                    <span>J{smoothness.maxDeltaJointIndex + 1} 轴 ({smoothness.maxJointDelta.toFixed(1)}°)</span>
                  </div>
                  <p className="text-[10px] text-slate-500">
                    平均跳变: {smoothness.avgJointDelta.toFixed(1)}°
                  </p>
                </div>

                <div className="space-y-1 text-xs">
                  <span className="text-slate-400">CNT连续插补增益补偿:</span>
                  <div className="font-mono font-bold text-purple-300 flex items-center gap-1.5">
                    <span>+{smoothness.cntBonus.toFixed(1)} 分</span>
                  </div>
                  <p className="text-[10px] text-slate-500">
                    开启 CNT 滤波平滑急停冲击
                  </p>
                </div>
              </div>

              {/* Joint Delta Spectrum Breakdown */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-cyan-400" />
                    各示教点间单步角位移波动剖面 (Joint Displacements Spectrum)
                  </h4>
                  <span className="text-[10px] text-slate-400 font-mono">单位: 度 (deg)</span>
                </div>

                <div className="space-y-2">
                  {waypoints.map((wp, idx) => {
                    if (idx === 0) return null;
                    const prev = waypoints[idx - 1];
                    const deltas = wp.joints.map((val, jIdx) => Math.abs(val - prev.joints[jIdx]));
                    const maxD = Math.max(...deltas);
                    return (
                      <div key={idx} className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-800/80 text-xs font-mono">
                        <div className="flex justify-between items-center mb-1 text-[11px]">
                          <span className="font-bold text-white">
                            P[{idx}] → P[{idx + 1}] ({wp.label})
                          </span>
                          <span className="text-slate-400">
                            {wp.motionType} · {wp.termination} · 最大位移: <strong className={maxD > 60 ? 'text-amber-400' : 'text-emerald-400'}>{maxD.toFixed(1)}°</strong>
                          </span>
                        </div>
                        <div className="grid grid-cols-6 gap-1 text-[10px]">
                          {deltas.map((d, dIdx) => (
                            <div key={dIdx} className="bg-slate-950 px-1.5 py-0.5 rounded flex justify-between border border-slate-800">
                              <span className="text-slate-500">J{dIdx + 1}:</span>
                              <span className={d > 45 ? 'text-amber-300 font-bold' : 'text-slate-300'}>{d.toFixed(1)}°</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Expert Engineering Optimization Recommendations */}
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-400" />
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                    FANUC ROBOGUIDE 离线示教专家优化建议
                  </h4>
                </div>

                <div className="space-y-2">
                  {smoothness.recommendations.map((rec, i) => (
                    <div key={i} className="flex items-start gap-2 text-xs text-slate-300 bg-slate-900/50 p-2.5 rounded-lg border border-slate-800/80">
                      <ChevronRight className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{rec}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-400" />
            <span>示教点位与平滑度评分将自动同步写入课后实验数据 JSON 导出包</span>
          </div>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg font-bold text-xs shadow transition cursor-pointer"
          >
            完成查看 & 关闭
          </button>
        </div>
      </motion.div>
    </div>
  );
};
