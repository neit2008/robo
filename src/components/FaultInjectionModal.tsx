import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  AlertTriangle, 
  Zap, 
  WifiOff, 
  Flame, 
  ShieldAlert, 
  RotateCw, 
  Activity, 
  CheckCircle2, 
  Radio, 
  Sliders, 
  Terminal, 
  AlertOctagon,
  RefreshCw,
  Cpu,
  Power
} from 'lucide-react';

export interface InjectedFault {
  id: 'motor_overload' | 'comm_loss' | 'e_stop' | 'encoder_error';
  code: string;
  name: string;
  shortDesc: string;
  category: 'SERVO' | 'COMMUNICATION' | 'SAFETY';
  targetAxis?: string;
  targetBus?: string;
  triggerTime: string;
  servoCutoff: boolean;
  brakesLocked: boolean;
  tpDisabled: boolean;
  dcsTripped: boolean;
  detailedCause: string;
  systemAction: string;
  troubleshootingSteps: string[];
}

interface FaultInjectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeFault: InjectedFault | null;
  faultSourceCleared: boolean;
  onInjectFault: (fault: InjectedFault) => void;
  onClearFaultSource: () => void;
  onSystemReset: () => void;
  sysLogs: string[];
}

export default function FaultInjectionModal({
  isOpen,
  onClose,
  activeFault,
  faultSourceCleared,
  onInjectFault,
  onClearFaultSource,
  onSystemReset,
  sysLogs
}: FaultInjectionModalProps) {
  const [selectedAxis, setSelectedAxis] = useState<string>('J2');
  const [selectedCommType, setSelectedCommType] = useState<'TP_CABLE' | 'ETHERNET_IP'>('TP_CABLE');
  const [activeTab, setActiveTab] = useState<'inject' | 'feedback' | 'log'>('inject');

  if (!isOpen) return null;

  // Preset generators
  const triggerMotorOverload = () => {
    const now = new Date().toLocaleTimeString();
    const fault: InjectedFault = {
      id: 'motor_overload',
      code: `SRVO-045 SVAL1 HVAL/OVC Motor Overload [${selectedAxis}]`,
      name: `伺服电机热过载/过电流保护 (Motor Overheat/Overload - ${selectedAxis}轴)`,
      shortDesc: `${selectedAxis} 轴伺服电机热保护积分 I²t 严重超标，电机表面温度与驱动电流越限`,
      category: 'SERVO',
      targetAxis: selectedAxis,
      triggerTime: now,
      servoCutoff: true,
      brakesLocked: true,
      tpDisabled: true,
      dcsTripped: true,
      detailedCause: `在 ${selectedAxis} 轴承受较大重力力矩或高频次快速启停时，电机绕组温度上升，或者由于机械轴承卡滞导致电机电流飙升至保护阈值（额定电流的 180% 以上）。控制器热模型监控到 I²t 超限，立即激活硬件保护。`,
      systemAction: `1. 伺服放大器 (Servo Amp) 瞬时封锁 PWM 逆变桥门极脉冲，高压主回路接触器 MCC 强行跳闸断开；\n2. ${selectedAxis} 轴及各联动轴高响应电磁抱闸线圈失电，抱闸于 15ms 内完成机械咬合，防止臂体下坠；\n3. 运动规划核心 (Motion Planner) 终止轨迹插补计算，将当前程序置于 PAUSE 挂起状态；\n4. 示教器 FAULT 指示灯高频闪烁，液晶屏置顶弹出 SRVO-045 红色警报，联锁锁定所有 JOG 点动功能。`,
      troubleshootingSteps: [
        `第 1 步：在故障控制台中点击“解除物理故障源（电机冷却/降温）”使过载热敏信号复位；`,
        `第 2 步：检查 ${selectedAxis} 轴机械导轨、减速机润滑油位，排查是否存在外部撞击机械卡阻或工件超重；`,
        `第 3 步：确认伺服放大器散热风扇运转正常，驱动器散热片无积尘过热；`,
        `第 4 步：在示教器或控制台上按下【RESET】按钮，等待伺服主回路预充电完成并恢复 READY。`
      ]
    };
    onInjectFault(fault);
    setActiveTab('feedback');
  };

  const triggerCommLoss = () => {
    const now = new Date().toLocaleTimeString();
    const isTP = selectedCommType === 'TP_CABLE';
    const fault: InjectedFault = {
      id: 'comm_loss',
      code: isTP ? 'COMM-063 Teach Pendant Communication Loss' : 'PRIO-063 EtherNet/IP Fieldbus Offline',
      name: isTP ? '示教器高速串行总线通信丢失 (TP Comm Loss)' : '现场总线 EtherNet/IP 掉线通信超时',
      shortDesc: isTP 
        ? '示教器与机器人主CPU通信心跳包连续丢失超过 200ms，现场总线协议帧校验失败'
        : '工业以太网现场通信适配器心跳丢失，与上位 PLC 握手信号超时中断',
      category: 'COMMUNICATION',
      targetBus: isTP ? 'TP Serial Bus' : 'EtherNet/IP',
      triggerTime: now,
      servoCutoff: true,
      brakesLocked: true,
      tpDisabled: true,
      dcsTripped: true,
      detailedCause: isTP
        ? `示教器连接软电缆受到外力拉扯、引脚氧化接触不良，或现场强电变频器谐波电磁干扰导致通信串行差分信号丢失。看门狗检测到连续 5 个控制周期无有效帧响应。`
        : `车间以太网交换机端口断开、双绞线缆破损或 IP 地址冲突，导致实时 I/O 扫描周期超过看门狗容限（RPI Timeout）。`,
      systemAction: `1. 控制器主板安全监控芯片判定人机示教接口失效（防止人机失联失控危险）；\n2. 紧急切断伺服系统双通道使能信号，所有轴机械抱闸实施安全制动；\n3. 示教器屏幕显示脱机告警窗口，禁用所有输入按键，防止误触指令发送；\n4. 向 DCS 安全回路和故障事件寄存器上报通信超时故障代码。`,
      troubleshootingSteps: [
        `第 1 步：在故障控制台中点击“恢复通信链路（电缆重连/心跳建立）”；`,
        `第 2 步：在实际生产中需检查示教器电缆插头屏蔽接地层，紧固快速航插接头；`,
        `第 3 步：排查走线槽是否与 380V 动力动力线混敷，确保通信线独立走屏蔽镀锌管；`,
        `第 4 步：通信链路握手恢复绿灯后，按示教器【RESET】消除脱机警报，恢复通信同步。`
      ]
    };
    onInjectFault(fault);
    setActiveTab('feedback');
  };

  const triggerEStop = () => {
    const now = new Date().toLocaleTimeString();
    const fault: InjectedFault = {
      id: 'e_stop',
      code: 'SRVO-005 SVAL1 Robot Emergency Stop (E-Stop Active)',
      name: '急停回路断开 / DCS 双通道安全联锁跳闸',
      shortDesc: '示教器或操作面板上的红色蘑菇头急停按钮被拍下，双通道常闭回路被物理切断',
      category: 'SAFETY',
      triggerTime: now,
      servoCutoff: true,
      brakesLocked: true,
      tpDisabled: true,
      dcsTripped: true,
      detailedCause: `急停硬件开关的双组常闭触点断开，硬件安全继电器与 DCS (Dual Check Safety) 核心监控到电路跳变，执行最高安全等级的 Cat.4 / PLe 安全制动。`,
      systemAction: `硬件直接切断驱动器动力接触器线圈回路，全轴抱闸抱死，示教器显示 SRVO-005 急停报警。`,
      troubleshootingSteps: [
        `第 1 步：顺时针旋转释放拍下的急停按钮蘑菇头；`,
        `第 2 步：检查安全栅栏门锁、安全光幕等外围安全联锁回路；`,
        `第 3 步：按示教器【RESET】复位双通道安全回路。`
      ]
    };
    onInjectFault(fault);
    setActiveTab('feedback');
  };

  const triggerEncoderError = () => {
    const now = new Date().toLocaleTimeString();
    const fault: InjectedFault = {
      id: 'encoder_error',
      code: `SRVO-068 SVAL1 DDA pulse abnormal [${selectedAxis}]`,
      name: `伺服绝对值编码器脉冲异常 (Pulse Coder Disconnect - ${selectedAxis}轴)`,
      shortDesc: `${selectedAxis} 轴脉冲编码器串行通信数据包校验错误，转子磁极位置反馈中断`,
      category: 'SERVO',
      targetAxis: selectedAxis,
      triggerTime: now,
      servoCutoff: true,
      brakesLocked: true,
      tpDisabled: true,
      dcsTripped: true,
      detailedCause: `编码器反馈电缆屏蔽受损、光电码盘信号衰减或串行数据帧校验错误，伺服驱动器无法准确判定转子绝对电角度。`,
      systemAction: `驱动器禁止向电机施加旋转磁场（防止飞车失控），强制机械抱闸锁定，伺服下电。`,
      troubleshootingSteps: [
        `第 1 步：在故障控制台中恢复编码器通信电缆连接；`,
        `第 2 步：检查编码器电池电压，排除掉电导致零点参考丢失；`,
        `第 3 步：按示教器【RESET】，如丢失零点需在安全模式下执行零位标定 (Mastering)。`
      ]
    };
    onInjectFault(fault);
    setActiveTab('feedback');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-4xl bg-slate-900 border border-slate-700/80 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg border ${
              activeFault 
                ? 'bg-red-950/80 border-red-500/80 text-red-400' 
                : 'bg-blue-950/80 border-blue-500/60 text-blue-400'
            }`}>
              <Zap className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm sm:text-base font-bold text-white tracking-wide">
                  工业机器人故障模式注入与报错响应系统
                </h3>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">
                  FANUC DCS 容错演练
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                模拟工业现场电机过载、通信总线丢失等真实工况，深度检验控制器报警联锁与系统响应机制
              </p>
            </div>
          </div>

          <button 
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Global Fault Status Strip */}
        <div className={`px-5 py-2.5 border-b font-mono text-xs flex flex-wrap items-center justify-between gap-3 ${
          activeFault 
            ? 'bg-red-950/60 border-red-800/80 text-red-200' 
            : 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
        }`}>
          <div className="flex items-center gap-2.5">
            <span className={`w-2.5 h-2.5 rounded-full ${activeFault ? 'bg-red-500 animate-ping' : 'bg-emerald-400'}`} />
            <span className="font-bold">
              {activeFault ? `【故障激活中】${activeFault.code}` : '【系统状态正常】伺服系统 READY，无激活故障'}
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span>MCC 接触器: <strong className={activeFault ? 'text-red-400' : 'text-emerald-400'}>{activeFault ? 'OPEN (断电)' : 'CLOSED (闭合)'}</strong></span>
            <span>电磁抱闸: <strong className={activeFault ? 'text-amber-400' : 'text-emerald-400'}>{activeFault ? 'ENGAGED (锁定)' : 'RELEASED (松开)'}</strong></span>
            <span>示教器控制: <strong className={activeFault ? 'text-red-400' : 'text-blue-400'}>{activeFault ? 'LOCKED (联锁禁用)' : 'ACTIVE (允许)'}</strong></span>
          </div>
        </div>

        {/* Tabs Bar */}
        <div className="flex items-center px-5 pt-3 bg-slate-900 border-b border-slate-800 gap-3">
          <button
            onClick={() => setActiveTab('inject')}
            className={`pb-2.5 px-2 text-xs font-bold transition-colors flex items-center gap-1.5 border-b-2 ${
              activeTab === 'inject' 
                ? 'text-yellow-400 border-yellow-400' 
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>故障源注入控制 (Fault Trigger)</span>
          </button>

          <button
            onClick={() => setActiveTab('feedback')}
            className={`pb-2.5 px-2 text-xs font-bold transition-colors flex items-center gap-1.5 border-b-2 ${
              activeTab === 'feedback' 
                ? 'text-red-400 border-red-400' 
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>系统报错响应与排故反馈 (Response & Recovery)</span>
            {activeFault && (
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            )}
          </button>

          <button
            onClick={() => setActiveTab('log')}
            className={`pb-2.5 px-2 text-xs font-bold transition-colors flex items-center gap-1.5 border-b-2 ${
              activeTab === 'log' 
                ? 'text-cyan-400 border-cyan-400' 
                : 'text-slate-400 border-transparent hover:text-slate-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>控制器黑匣子报警日志 ({sysLogs.length})</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          
          {/* TAB 1: FAULT INJECTION CONTROLS */}
          {activeTab === 'inject' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Fault Mode 1: Motor Overload */}
                <div className={`p-4 rounded-xl border transition-all ${
                  activeFault?.id === 'motor_overload' 
                    ? 'bg-red-950/40 border-red-500 ring-1 ring-red-500/50' 
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-orange-950/80 border border-orange-500/50 text-orange-400">
                        <Flame className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">电机热过载/过流故障</h4>
                        <span className="text-[10px] font-mono text-orange-400">SRVO-045 Motor Overload</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-orange-950 text-orange-300 border border-orange-800">
                      伺服高风险
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                    模拟在高速重载、加减速频密或减速箱机械卡死时，电机线圈持续流过大电流，触发驱动器 I²t 热累积模型保护。
                  </p>

                  <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800/80 mb-3 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">注入目标关节轴：</span>
                      <div className="flex gap-1">
                        {['J1', 'J2', 'J3', 'J4', 'J5', 'J6'].map(axis => (
                          <button
                            key={axis}
                            onClick={() => setSelectedAxis(axis)}
                            className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded border transition-all ${
                              selectedAxis === axis 
                                ? 'bg-orange-600 border-orange-400 text-white' 
                                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                            }`}
                          >
                            {axis}
                          </button>
                        ))}
                      </div>
                    </div>
                    <div className="text-[10px] text-slate-500 flex justify-between">
                      <span>模拟过载电流：22.4A (额定 12.0A)</span>
                      <span>温升估计：118°C &gt; 95°C 限值</span>
                    </div>
                  </div>

                  <button
                    onClick={triggerMotorOverload}
                    className="w-full py-2 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 active:scale-[0.98] text-white font-bold text-xs rounded-lg shadow-lg shadow-orange-950/40 flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Flame className="w-3.5 h-3.5" />
                    <span>手动注入：{selectedAxis} 轴电机过载故障</span>
                  </button>
                </div>

                {/* Fault Mode 2: Communication Loss */}
                <div className={`p-4 rounded-xl border transition-all ${
                  activeFault?.id === 'comm_loss' 
                    ? 'bg-red-950/40 border-red-500 ring-1 ring-red-500/50' 
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-blue-950/80 border border-blue-500/50 text-blue-400">
                        <WifiOff className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">总线/示教器通信丢失故障</h4>
                        <span className="text-[10px] font-mono text-blue-400">COMM-063 Communication Lost</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-blue-950 text-blue-300 border border-blue-800">
                      总线看门狗
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                    模拟示教器连接软电缆松脱拉断、电磁屏蔽击穿或现场以太网总线看门狗超时（&gt;200ms），系统立即丧失控制链路。
                  </p>

                  <div className="bg-slate-900/90 p-2.5 rounded-lg border border-slate-800/80 mb-3 space-y-2">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-400">通信总线类型：</span>
                      <div className="flex gap-1.5">
                        <button
                          onClick={() => setSelectedCommType('TP_CABLE')}
                          className={`px-2.5 py-0.5 text-[10px] font-mono font-bold rounded border transition-all ${
                            selectedCommType === 'TP_CABLE' 
                              ? 'bg-blue-600 border-blue-400 text-white' 
                              : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                          }`}
                        >
                          示教器串行总线
                        </button>
                        <button
                          onClick={() => setSelectedCommType('ETHERNET_IP')}
                          className={`px-2.5 py-0.5 text-[10px] font-mono font-bold rounded border transition-all ${
                            selectedCommType === 'ETHERNET_IP' 
                              ? 'bg-blue-600 border-blue-400 text-white' 
                              : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                          }`}
                        >
                          EtherNet/IP
                        </button>
                      </div>
                    </div>
                    <div className="text-[10px] text-slate-500 flex justify-between">
                      <span>看门狗心跳超时：连续 5 周期丢失</span>
                      <span>CRC 校验：帧校验和失败</span>
                    </div>
                  </div>

                  <button
                    onClick={triggerCommLoss}
                    className="w-full py-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 active:scale-[0.98] text-white font-bold text-xs rounded-lg shadow-lg shadow-blue-950/40 flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <WifiOff className="w-3.5 h-3.5" />
                    <span>手动注入：{selectedCommType === 'TP_CABLE' ? '示教器通信丢失' : '工业以太网掉线'}故障</span>
                  </button>
                </div>

                {/* Fault Mode 3: Emergency Stop Button Pressed */}
                <div className={`p-4 rounded-xl border transition-all ${
                  activeFault?.id === 'e_stop' 
                    ? 'bg-red-950/40 border-red-500 ring-1 ring-red-500/50' 
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-red-950/80 border border-red-500/50 text-red-400">
                        <AlertOctagon className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">急停回路断开 / DCS 双通道跳闸</h4>
                        <span className="text-[10px] font-mono text-red-400">SRVO-005 Emergency Stop</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-red-950 text-red-300 border border-red-800">
                      Cat.4 安全级
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                    模拟操作员突发状况拍下示教器或控制柜红色急停按钮，常闭触点断开切断硬件动力供电。
                  </p>

                  <button
                    onClick={triggerEStop}
                    className="w-full py-2 bg-slate-800 hover:bg-red-900/60 border border-red-600/60 text-red-300 font-bold text-xs rounded-lg shadow flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <AlertOctagon className="w-3.5 h-3.5 text-red-400" />
                    <span>手动触发：拍下急停按钮 (E-Stop)</span>
                  </button>
                </div>

                {/* Fault Mode 4: Pulse Coder Error */}
                <div className={`p-4 rounded-xl border transition-all ${
                  activeFault?.id === 'encoder_error' 
                    ? 'bg-red-950/40 border-red-500 ring-1 ring-red-500/50' 
                    : 'bg-slate-950/70 border-slate-800 hover:border-slate-700'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="p-2 rounded-lg bg-purple-950/80 border border-purple-500/50 text-purple-400">
                        <Activity className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white">绝对值编码器脉冲丢失</h4>
                        <span className="text-[10px] font-mono text-purple-400">SRVO-068 Pulse Coder Error</span>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800">
                      位置反馈故障
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 mb-3 leading-relaxed">
                    模拟 J3 轴编码器信号屏蔽线受损或接插件震动脱开，转子实时磁极角度丢失导致驱动器保护。
                  </p>

                  <button
                    onClick={triggerEncoderError}
                    className="w-full py-2 bg-slate-800 hover:bg-purple-900/60 border border-purple-600/60 text-purple-300 font-bold text-xs rounded-lg shadow flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Activity className="w-3.5 h-3.5 text-purple-400" />
                    <span>手动注入：{selectedAxis} 轴编码器脉冲丢失</span>
                  </button>
                </div>

              </div>

              {/* Troubleshooting & Recovery Quick Action Strip */}
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div>
                  <h5 className="text-xs font-bold text-white flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    故障排除与伺服系统复位测试 (Recovery & Reset Verification)
                  </h5>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    真实工业机器人必须先排除物理故障源（降温/接线），再按示教器 RESET 才能复位！
                  </p>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {activeFault && (
                    <button
                      onClick={onClearFaultSource}
                      disabled={faultSourceCleared}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition flex items-center gap-1.5 cursor-pointer ${
                        faultSourceCleared 
                          ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed' 
                          : 'bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-950/50'
                      }`}
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{faultSourceCleared ? '物理故障源已排除' : '解除物理故障源 (降温/重连)'}</span>
                    </button>
                  )}

                  <button
                    onClick={onSystemReset}
                    className="px-4 py-1.5 bg-red-600 hover:bg-red-500 active:scale-95 text-white rounded-lg text-xs font-bold font-mono transition flex items-center gap-1.5 shadow-lg shadow-red-950/50 cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" />
                    <span>示教器 RESET 复位</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SYSTEM ERROR RESPONSE & DIAGNOSTIC FEEDBACK */}
          {activeTab === 'feedback' && (
            <div className="space-y-4">
              {activeFault ? (
                <div className="space-y-4">
                  {/* Active Fault Overview Banner */}
                  <div className="p-4 bg-red-950/70 border border-red-500/80 rounded-xl space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 bg-red-600 text-white font-mono text-[10px] font-bold rounded">
                            ACTIVE ALARM
                          </span>
                          <span className="font-mono text-sm font-bold text-red-300">
                            {activeFault.code}
                          </span>
                        </div>
                        <h4 className="text-base font-bold text-white mt-1">
                          {activeFault.name}
                        </h4>
                        <p className="text-xs text-red-200/90 mt-0.5">
                          {activeFault.shortDesc}
                        </p>
                      </div>

                      <div className="text-right font-mono text-[11px] text-red-300">
                        <div>触发时间: {activeFault.triggerTime}</div>
                        <div className="text-[10px] text-red-400">级别: CRITICAL HALT</div>
                      </div>
                    </div>
                  </div>

                  {/* 4-Level Automatic Safety System Interlock Reaction */}
                  <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
                    <h5 className="text-xs font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-1.5">
                      <Cpu className="w-4 h-4 text-blue-400" />
                      控制器四重保护自动联动响应 (Controller Automatic Safety Response Chain)
                    </h5>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      
                      {/* Level 1: Servo Driver */}
                      <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-300 flex items-center gap-1.5">
                            <Zap className="w-3.5 h-3.5 text-yellow-400" />
                            1. 伺服驱动器动作
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-950 text-red-300 border border-red-800">
                            PWM 封锁
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          伺服放大器主控芯片在 2μs 内切断 IGBT 逆变桥脉冲输出，主回路交流接触器 MCC 跳闸，切断主电机供电，杜绝器件烧毁。
                        </p>
                      </div>

                      {/* Level 2: Mechanical Brakes */}
                      <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-300 flex items-center gap-1.5">
                            <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                            2. 机械抱闸制动
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800">
                            15ms 咬合
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          所有关节轴内置的常闭型电磁机械制动器失电抱死，利用高摩擦系数刹车片锁紧减速机输入轴，防止机械臂在重力作用下沉跌落。
                        </p>
                      </div>

                      {/* Level 3: Teach Pendant Interlock */}
                      <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-300 flex items-center gap-1.5">
                            <Radio className="w-3.5 h-3.5 text-blue-400" />
                            3. 示教器按键联锁
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-950 text-red-300 border border-red-800">
                            JOG/FWD 禁用
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          示教器指示灯亮起红色 FAULT，蜂鸣器长鸣，TP 固件锁定所有点动按键（J1~J6）与程序单步运行键，防止操作员盲目移动机器人。
                        </p>
                      </div>

                      {/* Level 4: DCS Safety Bus */}
                      <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-300 flex items-center gap-1.5">
                            <Power className="w-3.5 h-3.5 text-red-400" />
                            4. DCS 双安全回路
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-950 text-red-300 border border-red-800">
                            DCS TRIPPED
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          Dual Check Safety 双 CPU 架构比对故障状态无误后，将当前状态标记为非自愈型安全关断，并向控制器 EEPROM 写入报警时间戳。
                        </p>
                      </div>

                    </div>
                  </div>

                  {/* Root Cause & Controller Action */}
                  <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800 space-y-3">
                    <div>
                      <h5 className="text-xs font-bold text-white mb-1">
                        物理诱因与检测机理 (Root Cause & Detection Physics):
                      </h5>
                      <p className="text-xs text-slate-300 leading-relaxed bg-slate-900 p-2.5 rounded-lg border border-slate-800 font-mono text-[11px]">
                        {activeFault.detailedCause}
                      </p>
                    </div>

                    <div>
                      <h5 className="text-xs font-bold text-white mb-1">
                        系统级控制策略与排故指南 (Standard Operating Procedure):
                      </h5>
                      <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 space-y-1.5 text-xs text-slate-300">
                        {activeFault.troubleshootingSteps.map((step, idx) => (
                          <div key={idx} className="flex items-start gap-2">
                            <span className="text-emerald-400 font-bold shrink-0">✔</span>
                            <span className="leading-relaxed">{step}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Troubleshooting Actions Strip */}
                  <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-between gap-3">
                    <div className="text-xs text-slate-300">
                      <span>物理故障源状态：</span>
                      <strong className={faultSourceCleared ? "text-emerald-400" : "text-amber-400"}>
                        {faultSourceCleared ? "已恢复正常 (允许按 RESET 复位)" : "未排除 (请先点击消除物理故障源)"}
                      </strong>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={onClearFaultSource}
                        disabled={faultSourceCleared}
                        className={`px-3 py-1.5 text-xs font-bold rounded font-mono transition flex items-center gap-1.5 ${
                          faultSourceCleared
                            ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                            : 'bg-amber-600 hover:bg-amber-500 text-white shadow cursor-pointer'
                        }`}
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>消除物理故障源 (降温/重连)</span>
                      </button>

                      <button
                        onClick={onSystemReset}
                        className="px-4 py-1.5 bg-red-600 hover:bg-red-500 text-white rounded text-xs font-bold font-mono transition flex items-center gap-1.5 shadow cursor-pointer"
                      >
                        <RotateCw className="w-3.5 h-3.5" />
                        <span>示教器 RESET 复位</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center bg-slate-950/60 rounded-xl border border-slate-800 space-y-3">
                  <div className="w-12 h-12 rounded-full bg-emerald-950/80 border border-emerald-500/60 text-emerald-400 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">当前系统运行正常，伺服状态良好</h4>
                    <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
                      尚未注入任何故障。您可以在“故障源注入控制”选项卡中选择触发“电机热过载”或“总线通信丢失”，实时观察机器人控制器的安全联锁响应机制。
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveTab('inject')}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-lg shadow cursor-pointer transition"
                  >
                    前往故障源注入控制台 &gt;
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: CONTROLLER SYSLOG CONSOLE */}
          {activeTab === 'log' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-mono">FANUC System Event & Diagnostic Log Buffer</span>
                <span className="text-[10px] text-slate-500">自动时间戳记录</span>
              </div>

              <div className="bg-black/90 p-3.5 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 space-y-1.5 max-h-96 overflow-y-auto shadow-inner">
                {sysLogs.length === 0 ? (
                  <div className="text-slate-600 text-center py-6">暂无报警事件记录</div>
                ) : (
                  sysLogs.map((log, idx) => {
                    const isAlarm = log.includes('ALARM') || log.includes('ERROR') || log.includes('SRVO') || log.includes('COMM');
                    const isWarn = log.includes('WARN') || log.includes('INTERLOCK') || log.includes('切断');
                    const isSuccess = log.includes('RECOVERY') || log.includes('RESET') || log.includes('READY') || log.includes('NORMAL');
                    return (
                      <div 
                        key={idx} 
                        className={`leading-relaxed px-1.5 py-0.5 rounded ${
                          isAlarm ? 'text-red-400 bg-red-950/30' :
                          isWarn ? 'text-amber-300 bg-amber-950/20' :
                          isSuccess ? 'text-emerald-400 bg-emerald-950/20' :
                          'text-slate-400'
                        }`}
                      >
                        {log}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-950 border-t border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-blue-400" />
            <span>FANUC R-30iB Controller Virtual Diagnostic Environment</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded text-xs transition"
            >
              返回模拟示教器
            </button>
          </div>
        </div>

      </motion.div>
    </div>
  );
}
