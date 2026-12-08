import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Compass, 
  Terminal, 
  ShieldAlert, 
  Layers, 
  AlertTriangle, 
  CheckCircle2, 
  HelpCircle, 
  ChevronRight, 
  Sliders, 
  ArrowRight,
  BookOpen,
  Cpu,
  Workflow,
  Sparkles,
  Search,
  ExternalLink
} from 'lucide-react';

interface AlarmItem {
  code: string;
  category: string;
  name: string;
  description: string;
  solution: string;
}

export default function RoboguideKnowledge() {
  const [activeTab, setActiveTab] = useState<'coord' | 'tp' | 'programming' | 'workflow' | 'alarms'>('coord');
  const [selectedCoord, setSelectedCoord] = useState<'JOINT' | 'WORLD' | 'TOOL' | 'USER'>('JOINT');
  const [alarmSearch, setAlarmSearch] = useState('');
  const [selectedAlarm, setSelectedAlarm] = useState<AlarmItem | null>(null);

  // Alarm Database
  const ALARM_LIST: AlarmItem[] = [
    {
      code: 'SRVO-003',
      category: 'SERVO 伺服报警',
      name: 'Deadman switch released (使能开关松开)',
      description: '在手动示教 (T1/T2 模式) 时，示教器后侧的三段式使能开关被完全松开，或在紧急状态下被过度捏紧到第三段，导致急停回路切断。',
      solution: '双手规范操作：保持示教器后部三段式使能开关处于中间位置（轻捏状态），按住 SHIFT 键，然后按下示教器 RESET 键清除报警。'
    },
    {
      code: 'SRVO-006',
      category: 'SERVO 伺服报警',
      name: 'Hand broken (手部破损/防撞传感器触发)',
      description: '末端执行器或焊枪防撞过载传感器检测到碰撞或信号线缆断开。',
      solution: '检查末端工具是否有机械干涉碰撞；若已脱离危险，可按住示教器 SHIFT 键并在 MENU > SYSTEM > OT Release 中点选临时忽略，倒车脱困。'
    },
    {
      code: 'MOTN-017',
      category: 'MOTION 运动报警',
      name: 'Limit over (关节达到行程软/硬限位)',
      description: '机器人某一个轴运行的角度超过了预设的行程极限值（$PARAM_GROUP[1].$LOWERLMT 或 $UPPERLMT）。',
      solution: '观察示教器 POSN 画面确认超限轴（如 J2/J3），切换为 JOINT 坐标系，反方向手动 JOG 点动退出超限区域。'
    },
    {
      code: 'INTP-106',
      category: 'INTERP 解释器报警',
      name: 'Invalid data for instruction (指令数据无效)',
      description: '执行 TP 程序时，目标点位数据未被初始化、位置变量未示教、或者指定的寄存器超出范围。',
      solution: '在示教器上选中该点位（如 P[1]），按下 TOUCHUP（更新点位）重新录制当前姿态；或检查寄存器数值是否越界。'
    },
    {
      code: 'SYST-004',
      category: 'SYSTEM 系统报警',
      name: 'Safety fence open (安全门开启/光栅遮挡)',
      description: '工业机器人外围安全围栏的联锁门开关断开，或安全区域光电保护装置被人员/杂物遮挡。',
      solution: '确认人员已完全退出工作站安全区域，关闭安全门复位安全继电器，再按下控制柜或操作台上的 FAULT RESET 按钮。'
    },
    {
      code: 'PROG-040',
      category: 'PROGRAM 程序报警',
      name: 'Already running (程序正在运行中)',
      description: '控制器当前正在后台或主任务执行某一 TP 程序，用户尝试启动另一主程序发生冲突。',
      solution: '按示教器 FCTN > 1 ABORT (ALL) 强制中止所有运行中的程序任务，重新选择并启动。'
    }
  ];

  const filteredAlarms = ALARM_LIST.filter(a => 
    a.code.toLowerCase().includes(alarmSearch.toLowerCase()) || 
    a.name.toLowerCase().includes(alarmSearch.toLowerCase()) ||
    a.description.toLowerCase().includes(alarmSearch.toLowerCase())
  );

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden my-12">
      {/* Top Header Bar */}
      <div className="bg-slate-900 text-white p-6 border-b border-slate-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 text-[11px] font-bold tracking-wider uppercase mb-2">
              <BookOpen className="w-3.5 h-3.5" />
              FANUC ROBOGUIDE 核心基础知识手册
            </div>
            <h3 className="text-xl md:text-2xl font-bold tracking-tight text-white">
              离线编程、示教器操作与工业规范全景指南
            </h3>
            <p className="text-slate-400 text-xs md:text-sm mt-1 max-w-3xl">
              结合发那科 (FANUC) 工业标准，系统掌握机器人四大坐标系转换、TP 示教编程语言、三段使能操作逻辑与 DCS 虚拟安全仿真。
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded bg-slate-800 border border-slate-700 text-xs text-slate-300 font-mono">
              FANUC OS: V9.40 / ROBOGUIDE
            </span>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 mt-6 pt-4 border-t border-slate-800">
          <button
            onClick={() => setActiveTab('coord')}
            className={`px-4 py-2 rounded text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'coord'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Compass className="w-4 h-4" />
            1. 坐标系体系架构
          </button>
          
          <button
            onClick={() => setActiveTab('tp')}
            className={`px-4 py-2 rounded text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'tp'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Sliders className="w-4 h-4" />
            2. 示教器 (TP) 规范操作
          </button>
          
          <button
            onClick={() => setActiveTab('programming')}
            className={`px-4 py-2 rounded text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'programming'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Terminal className="w-4 h-4" />
            3. TP 指令语法与逻辑
          </button>
          
          <button
            onClick={() => setActiveTab('workflow')}
            className={`px-4 py-2 rounded text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'workflow'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <Workflow className="w-4 h-4" />
            4. 离线仿真工程流程与 DCS
          </button>

          <button
            onClick={() => setActiveTab('alarms')}
            className={`px-4 py-2 rounded text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'alarms'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-slate-800/80 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            5. 报警代码诊断手册
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-6 md:p-8 bg-slate-50">
        {/* TAB 1: 坐标系体系架构 */}
        {activeTab === 'coord' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <div>
                  <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Compass className="w-5 h-5 text-blue-600" />
                    FANUC 工业机器人四大基本坐标系解析
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    机器人的空间运动本质是在不同参考系之间的齐次矩阵变换。正确选择坐标系可成倍提升示教效率并杜绝奇异点撞机事故。
                  </p>
                </div>
                
                {/* Coordinate Selector */}
                <div className="flex gap-1.5 p-1 bg-slate-100 rounded-lg border border-slate-200">
                  {(['JOINT', 'WORLD', 'TOOL', 'USER'] as const).map(coord => (
                    <button
                      key={coord}
                      onClick={() => setSelectedCoord(coord)}
                      className={`px-3 py-1.5 text-xs font-bold font-mono rounded transition-colors ${
                        selectedCoord === coord 
                          ? 'bg-blue-600 text-white shadow-xs' 
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {coord}
                    </button>
                  ))}
                </div>
              </div>

              {/* Coordinate Details Card */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={selectedCoord}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.15 }}
                  className="grid lg:grid-cols-12 gap-6"
                >
                  <div className="lg:col-span-7 space-y-4">
                    {selectedCoord === 'JOINT' && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-[11px] font-bold">关节坐标系 (JOINT)</span>
                          <span className="text-xs text-slate-500 font-mono">基准：各单轴物理驱动电机</span>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          关节坐标系以机器人各个旋转或移动关节为基准，不经过笛卡尔空间逆运动学变换。按住 J1~J6 对应的点动键时，只有对应的单独轴发生旋转运动，单位为角度 (度 °) 或行程 (mm)。
                        </p>
                        <div className="bg-slate-50 border border-slate-200 rounded p-3 text-xs space-y-1.5">
                          <div className="font-bold text-slate-800">📌 工业典型应用场景：</div>
                          <ul className="list-disc pl-4 text-slate-600 space-y-1">
                            <li><strong>解脱机械奇异点 (Singularity)</strong>：当机器人的 J4、J5、J6 轴共线导致雅可比矩阵奇异、笛卡尔运动报警时，切换到 JOINT 模式手动旋转 J5 快速脱出。</li>
                            <li><strong>零点标定 (Mastering)</strong>：机械原点校准和刻度线 (Vernier Scale) 对齐。</li>
                            <li><strong>出厂装箱与运输姿态调整</strong>：将各轴收缩折叠到安全的最小几何空间。</li>
                          </ul>
                        </div>
                      </div>
                    )}

                    {selectedCoord === 'WORLD' && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-bold">世界大地坐标系 (WORLD)</span>
                          <span className="text-xs text-slate-500 font-mono">基准：机器人本体底座几何中心</span>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          WORLD 坐标系由机器人出厂安装原点定义。默认原点位于 J1 旋转中心轴与 J2 摆动轴相交投影处的底座中心。严格遵循<strong>右手直角笛卡尔坐标定则</strong>：
                        </p>
                        <div className="grid grid-cols-3 gap-2 text-center text-xs">
                          <div className="p-2 bg-red-50 border border-red-200 rounded font-mono">
                            <span className="font-bold text-red-600">+X 轴</span>
                            <div className="text-[10px] text-slate-500 mt-1">正前方水平方向</div>
                          </div>
                          <div className="p-2 bg-blue-50 border border-blue-200 rounded font-mono">
                            <span className="font-bold text-blue-600">+Y 轴</span>
                            <div className="text-[10px] text-slate-500 mt-1">正左侧水平方向</div>
                          </div>
                          <div className="p-2 bg-green-50 border border-green-200 rounded font-mono">
                            <span className="font-bold text-green-600">+Z 轴</span>
                            <div className="text-[10px] text-slate-500 mt-1">垂直向上方向</div>
                          </div>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded p-3 text-xs space-y-1.5">
                          <div className="font-bold text-slate-800">📌 工业典型应用场景：</div>
                          <ul className="list-disc pl-4 text-slate-600 space-y-1">
                            <li>宏观长距离转移搬运点位示教。</li>
                            <li>工厂全局坐标定位、与外部传送带导轨的物理空间对齐。</li>
                          </ul>
                        </div>
                      </div>
                    )}

                    {selectedCoord === 'TOOL' && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 text-[11px] font-bold">工具坐标系 (TOOL / TCP)</span>
                          <span className="text-xs text-slate-500 font-mono">基准：末端夹爪/焊枪尖端点 TCP</span>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          默认出厂工具坐标系位于第六轴安装法兰中心（机械接口）。当安装夹爪、胶枪或焊枪后，必须标定新的<strong>工具中心点 (TCP, Tool Center Point)</strong>。点动 +Z 时，机器人末端沿工具当前倾斜轴向前推进。
                        </p>
                        <div className="bg-amber-50 border border-amber-200 rounded p-3 text-xs space-y-2">
                          <div className="font-bold text-amber-900">🛠️ TCP 标定两大标准方法：</div>
                          <div className="grid sm:grid-cols-2 gap-2 text-slate-700">
                            <div className="bg-white p-2 rounded border border-amber-200">
                              <span className="font-bold text-slate-900">三点标定法 (3-Point Method)</span>
                              <p className="text-[11px] text-slate-500 mt-0.5">从 3 个截然不同的空间姿态将工具针尖接触固定固定尖点，仅计算 TCP 的 X, Y, Z 偏移量。</p>
                            </div>
                            <div className="bg-white p-2 rounded border border-amber-200">
                              <span className="font-bold text-slate-900">六点标定法 (6-Point Method)</span>
                              <p className="text-[11px] text-slate-500 mt-0.5">前 3 点确定位置偏移，后 3 点确定工具坐标系 Z 方向与 X/Y 姿态旋转角度 (W, P, R)。</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedCoord === 'USER' && (
                      <div className="space-y-3">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 text-[11px] font-bold">用户坐标系 (USER FRAME)</span>
                          <span className="text-xs text-slate-500 font-mono">基准：自定义倾斜工作台或托盘工件</span>
                        </div>
                        <p className="text-sm text-slate-700 leading-relaxed">
                          USER 坐标系由示教人员自定义建立在倾斜工作台、治具或托盘工件上。建立后，无论工作台在车间中以何种倾角摆放，机器人的 X、Y 运动将完全贴合工件表面滑动，Z 轴始终垂直于工作台面。
                        </p>
                        <div className="bg-slate-50 border border-slate-200 rounded p-3 text-xs space-y-1.5">
                          <div className="font-bold text-slate-800">📌 工业重大生产价值：</div>
                          <ul className="list-disc pl-4 text-slate-600 space-y-1">
                            <li><strong>矩阵码垛与点阵涂胶</strong>：只需沿 USER 坐标系的 X、Y 轴循环增加步长偏置即可，无需每次重新示教空间倾角。</li>
                            <li><strong>快速换产与移位恢复</strong>：若工位发生位置位移，只需重新标定该 USER 坐标系的 3 点（原点、X轴、Y轴），整个包含成百上千点位的焊接程序立刻恢复精确作业！</li>
                          </ul>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Interactive Visual Comparison Column */}
                  <div className="lg:col-span-5 bg-slate-900 text-white rounded-lg p-4 font-mono text-xs flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
                        <span className="text-slate-400 text-[10px]">CURRENT ACTIVE FRAME</span>
                        <span className="text-blue-400 font-bold tracking-wider">{selectedCoord}</span>
                      </div>

                      <div className="space-y-2 mb-4">
                        <div className="text-[11px] text-slate-300">示教器 POSN 显示格式对比例：</div>
                        {selectedCoord === 'JOINT' ? (
                          <div className="bg-black/50 p-3 rounded border border-slate-800 text-slate-300 space-y-1">
                            <div className="text-emerald-400 font-bold mb-1">关节度数 (Joint Angles)</div>
                            <div className="flex justify-between"><span>J1:</span> <span>0.00 deg</span></div>
                            <div className="flex justify-between"><span>J2:</span> <span>30.00 deg</span></div>
                            <div className="flex justify-between"><span>J3:</span> <span>-40.00 deg</span></div>
                            <div className="flex justify-between"><span>J4:</span> <span>0.00 deg</span></div>
                            <div className="flex justify-between"><span>J5:</span> <span>60.00 deg</span></div>
                            <div className="flex justify-between"><span>J6:</span> <span>0.00 deg</span></div>
                          </div>
                        ) : (
                          <div className="bg-black/50 p-3 rounded border border-slate-800 text-slate-300 space-y-1">
                            <div className="text-blue-400 font-bold mb-1">
                              笛卡尔位姿 [X,Y,Z, W,P,R]
                            </div>
                            <div className="flex justify-between"><span>X:</span> <span>450.20 mm</span></div>
                            <div className="flex justify-between"><span>Y:</span> <span>0.00 mm</span></div>
                            <div className="flex justify-between"><span>Z:</span> <span>210.50 mm</span></div>
                            <div className="flex justify-between text-slate-400"><span>W (Yaw/Roll):</span> <span>180.00 deg</span></div>
                            <div className="flex justify-between text-slate-400"><span>P (Pitch):</span> <span>0.00 deg</span></div>
                            <div className="flex justify-between text-slate-400"><span>R (Roll):</span> <span>-90.00 deg</span></div>
                            <div className="text-[9px] text-amber-400 pt-1 border-t border-slate-800 mt-1">
                              形态构型 (Config): N U T, 0, 0, 0
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="p-2.5 rounded bg-blue-950/40 border border-blue-900/50 text-[11px] text-blue-200">
                      💡 <strong>实训口诀</strong>：初学走位先用 JOINT，避开障碍进 WORLD；贴近工件切 TOOL，倾斜矩阵建 USER！
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* TAB 2: 示教器 (TP) 规范操作 */}
        {activeTab === 'tp' && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-3 gap-6">
              {/* Feature 1: Deadman Switch */}
              <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold mb-3 border border-amber-200">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mb-1">三段式安全使能开关 (Deadman)</h4>
                  <p className="text-xs text-slate-500 mb-3 leading-relaxed">
                    位于示教器背部，防止操作人员在发生触电、惊慌失措或丧失意识时引发恶性撞机或伤人事故。
                  </p>
                  <div className="space-y-1.5 text-xs text-slate-600">
                    <div className="p-2 rounded bg-red-50 text-red-700 border border-red-100 flex items-center justify-between">
                      <span>状态 1: 完全松开</span>
                      <span className="font-bold">伺服断电 (OFF)</span>
                    </div>
                    <div className="p-2 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center justify-between">
                      <span>状态 2: 轻捏在中间位</span>
                      <span className="font-bold">使能有效 (READY)</span>
                    </div>
                    <div className="p-2 rounded bg-red-50 text-red-700 border border-red-100 flex items-center justify-between">
                      <span>状态 3: 惊慌重度捏到底</span>
                      <span className="font-bold">紧急断电 (E-STOP)</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400">
                  ⚠️ 任何时候严禁使用扎带或胶带卡死使能开关！
                </div>
              </div>

              {/* Feature 2: Two-Hand Rule */}
              <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold mb-3 border border-blue-200">
                    <Sliders className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mb-1">双手联动安全原则 (SHIFT 互锁)</h4>
                  <p className="text-xs text-slate-500 mb-3 leading-relaxed">
                    FANUC 工业系统强制采用硬件与软件双重互锁逻辑，防止示教人员单手误碰按钮导致机器人突发动作。
                  </p>
                  <div className="bg-slate-50 p-3 rounded border border-slate-200 space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 bg-yellow-500 text-slate-950 rounded font-mono font-bold text-[10px]">1. 开关置ON</span>
                      <span className="text-slate-700">打开示教器 TP 开关</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 bg-slate-800 text-white rounded font-mono font-bold text-[10px]">2. 轻捏使能</span>
                      <span className="text-slate-700">左手持握中间档</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 bg-blue-600 text-white rounded font-mono font-bold text-[10px]">3. SHIFT 键</span>
                      <span className="text-slate-700">左手拇指常按 SHIFT</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 bg-emerald-600 text-white rounded font-mono font-bold text-[10px]">4. JOG / FWD</span>
                      <span className="text-slate-700">右手按点动或运行键</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400">
                  松开 SHIFT 键瞬间，机械臂将在 10ms 内触发制动悬停。
                </div>
              </div>

              {/* Feature 3: Speed Overrides */}
              <div className="bg-white p-5 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold mb-3 border border-emerald-200">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 mb-1">示教点动速度分级阶梯 (Override)</h4>
                  <p className="text-xs text-slate-500 mb-3 leading-relaxed">
                    通过示教器右上方【+%】与【-%】按键进行实时变速，严禁未经低速验证直接高速走位。
                  </p>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between items-center p-1.5 bg-slate-50 rounded">
                      <span className="font-mono font-bold text-slate-700">VFINE / FINE</span>
                      <span className="text-slate-500">微米级针尖校准定位</span>
                    </div>
                    <div className="flex justify-between items-center p-1.5 bg-blue-50 text-blue-900 rounded">
                      <span className="font-mono font-bold">1% ~ 5%</span>
                      <span className="text-slate-600">接近夹具/工件的安全逼近速度</span>
                    </div>
                    <div className="flex justify-between items-center p-1.5 bg-amber-50 text-amber-900 rounded">
                      <span className="font-mono font-bold">10% ~ 50%</span>
                      <span className="text-slate-600">空旷空间手动点动与试运行 (Dry-Run)</span>
                    </div>
                    <div className="flex justify-between items-center p-1.5 bg-purple-50 text-purple-900 rounded">
                      <span className="font-mono font-bold">100% (AUTO)</span>
                      <span className="text-slate-600">安全门闭合后的量产满速自动生产</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-400">
                  T1 模式强制硬件限速 ≤ 250mm/s，保障示教人员安全反应时间。
                </div>
              </div>
            </div>

            {/* Key Reference Table */}
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
              <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center gap-2">
                <Terminal className="w-4 h-4 text-blue-600" />
                FANUC 示教器常用按键功能速查表
              </h4>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded border border-slate-200">
                  <div className="font-mono font-bold text-blue-700">COORD</div>
                  <div className="text-slate-600 mt-1">循环切换当前运动坐标系 (JOINT ↔ JGFRM ↔ WORLD ↔ TOOL ↔ USER)。</div>
                </div>
                <div className="p-3 bg-slate-50 rounded border border-slate-200">
                  <div className="font-mono font-bold text-blue-700">STEP</div>
                  <div className="text-slate-600 mt-1">切换连续执行与单步试运行模式。单步模式每次按 FWD 只执行当前 1 行指令。</div>
                </div>
                <div className="p-3 bg-slate-50 rounded border border-slate-200">
                  <div className="font-mono font-bold text-blue-700">FWD / BWD</div>
                  <div className="text-slate-600 mt-1">正向执行 / 逆向退步执行程序指令（需与 SHIFT 键组合使用）。</div>
                </div>
                <div className="p-3 bg-slate-50 rounded border border-slate-200">
                  <div className="font-mono font-bold text-blue-700">POSN</div>
                  <div className="text-slate-600 mt-1">实时在屏幕上切换查看当前 TCP 绝对空间坐标或各轴度数。</div>
                </div>
                <div className="p-3 bg-slate-50 rounded border border-slate-200">
                  <div className="font-mono font-bold text-blue-700">RESET</div>
                  <div className="text-slate-600 mt-1">故障复位键。当故障源消除后（如安全回路接通），消除示教器报警光标。</div>
                </div>
                <div className="p-3 bg-slate-50 rounded border border-slate-200">
                  <div className="font-mono font-bold text-blue-700">TOUCHUP</div>
                  <div className="text-slate-600 mt-1">点位重录键 (F5)。将光标所在点位的数值立即更新为机器人当前真实位姿。</div>
                </div>
                <div className="p-3 bg-slate-50 rounded border border-slate-200">
                  <div className="font-mono font-bold text-blue-700">DATA</div>
                  <div className="text-slate-600 mt-1">查看和修改通用寄存器 R[i] 与位置寄存器 PR[i]。</div>
                </div>
                <div className="p-3 bg-slate-50 rounded border border-slate-200">
                  <div className="font-mono font-bold text-blue-700">FCTN</div>
                  <div className="text-slate-600 mt-1">功能辅助菜单，提供强制中止所有任务 (ABORT ALL)、快速释放抱闸等。</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: TP 指令语法与逻辑 */}
        {activeTab === 'programming' && (
          <div className="space-y-6">
            <div className="grid lg:grid-cols-12 gap-6">
              {/* Left Column: Instruction Breakdown */}
              <div className="lg:col-span-7 bg-white p-6 rounded-lg border border-slate-200 shadow-sm space-y-4">
                <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-blue-600" />
                  FANUC TP 运动指令解构与语法四要素
                </h4>
                
                {/* Syntax Diagram */}
                <div className="bg-slate-900 text-white p-4 rounded-lg font-mono text-xs overflow-x-auto space-y-3">
                  <div className="text-slate-400 text-[10px]">标准的 FANUC TP 运动指令格式：</div>
                  <div className="text-base font-bold tracking-wider flex items-center gap-2 flex-wrap">
                    <span className="text-slate-500">1:</span>
                    <span className="text-yellow-400 bg-yellow-400/20 px-1.5 py-0.5 rounded">J</span>
                    <span className="text-blue-400 bg-blue-400/20 px-1.5 py-0.5 rounded">P[1:PICK]</span>
                    <span className="text-emerald-400 bg-emerald-400/20 px-1.5 py-0.5 rounded">100%</span>
                    <span className="text-purple-400 bg-purple-400/20 px-1.5 py-0.5 rounded">FINE</span>
                  </div>
                  <div className="text-slate-400 text-[10px] pt-1 border-t border-slate-800">
                    直线运动指令格式：
                  </div>
                  <div className="text-base font-bold tracking-wider flex items-center gap-2 flex-wrap">
                    <span className="text-slate-500">2:</span>
                    <span className="text-yellow-400 bg-yellow-400/20 px-1.5 py-0.5 rounded">L</span>
                    <span className="text-blue-400 bg-blue-400/20 px-1.5 py-0.5 rounded">P[2:PLACE]</span>
                    <span className="text-emerald-400 bg-emerald-400/20 px-1.5 py-0.5 rounded">250mm/sec</span>
                    <span className="text-purple-400 bg-purple-400/20 px-1.5 py-0.5 rounded">CNT50</span>
                  </div>
                </div>

                <div className="space-y-3 text-xs text-slate-700">
                  <div className="p-3 bg-slate-50 rounded border border-slate-200">
                    <span className="font-bold text-yellow-700">① 动作类型 (Motion Type)</span>
                    <p className="text-slate-600 mt-1">
                      <strong>J (Joint 关节插补)</strong>：机械臂各关节以协调角速度同时启动并同时到达，路径为自由空间弧线，速度最快且不容易发生奇异点报错；<br />
                      <strong>L (Linear 直线插补)</strong>：末端 TCP 在笛卡尔空间严格沿直线移动，用于装配插拔、涂胶和避障出料；<br />
                      <strong>C (Circular 圆弧插补)</strong>：由连续两个点确定空间圆弧轨迹。
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded border border-slate-200">
                    <span className="font-bold text-blue-700">② 位置指示符 (Position Identifier)</span>
                    <p className="text-slate-600 mt-1">
                      <strong>P[i] (固定示教点)</strong>：绑死在特定程序中的示教点位；<br />
                      <strong>PR[i] (全局位置寄存器)</strong>：可在多个程序间共享，支持矩阵加减偏移 (如 PR[1, 3] = PR[1, 3] + 50 向上抬高 50mm)。
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded border border-slate-200">
                    <span className="font-bold text-emerald-700">③ 运动速度 (Speed Specification)</span>
                    <p className="text-slate-600 mt-1">
                      J 运动通常用关节百分比 <strong>1%~100%</strong>；L/C 运动使用末端线速度 <strong>mm/sec</strong> 或秒数 <strong>sec</strong>。
                    </p>
                  </div>

                  <div className="p-3 bg-slate-50 rounded border border-slate-200">
                    <span className="font-bold text-purple-700">④ 定位终止类型 (Termination Type)</span>
                    <p className="text-slate-600 mt-1">
                      <strong>FINE</strong>：机器人精确停准在目标点，速度降为 0 并确认到达公差带后才执行下一行，用于抓取放料与拍照；<br />
                      <strong>CNT (0~100)</strong>：连续转弯过渡。数值越大，拐弯倒角半径越大，运动越平滑且节省节拍，但轨迹会远离目标点。
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Complete Example Code */}
              <div className="lg:col-span-5 bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-emerald-600" />
                    标准工业取放件 (Pick & Place) TP 示范程序
                  </h4>
                  <p className="text-xs text-slate-500 mb-3">
                    包含点位运动、数字量夹爪 I/O 交互与安全条件等待。
                  </p>

                  <div className="bg-slate-950 p-3.5 rounded-lg font-mono text-[11px] text-slate-300 space-y-1 overflow-x-auto border border-slate-800 leading-relaxed">
                    <div className="text-slate-500 font-bold mb-1">/PROG  PICK_AND_PLACE</div>
                    <div><span className="text-slate-600"> 1:</span>  UFRAME_NUM=1 ;</div>
                    <div><span className="text-slate-600"> 2:</span>  UTOOL_NUM=1 ;</div>
                    <div><span className="text-slate-600"> 3:</span>  J P[1:HOME] 100% FINE ;</div>
                    <div><span className="text-slate-600"> 4:</span>  WAIT DI[1:PART_READY]=ON ;</div>
                    <div><span className="text-slate-600"> 5:</span>  J P[2:ABOVE_PICK] 80% CNT50 ;</div>
                    <div><span className="text-slate-600"> 6:</span>  L P[3:PICK] 200mm/sec FINE ;</div>
                    <div><span className="text-slate-600"> 7:</span>  RO[1:GRIPPER_CLOSE]=ON ;</div>
                    <div><span className="text-slate-600"> 8:</span>  WAIT DI[2:GRIPPED]=ON TIMEOUT,10s ;</div>
                    <div><span className="text-slate-600"> 9:</span>  L P[2:ABOVE_PICK] 200mm/sec CNT50 ;</div>
                    <div><span className="text-slate-600">10:</span>  J P[4:PLACE_APPROACH] 100% CNT50 ;</div>
                    <div><span className="text-slate-600">11:</span>  L P[5:PLACE] 150mm/sec FINE ;</div>
                    <div><span className="text-slate-600">12:</span>  RO[1:GRIPPER_CLOSE]=OFF ;</div>
                    <div><span className="text-slate-600">13:</span>  WAIT 0.50(sec) ;</div>
                    <div><span className="text-slate-600">14:</span>  L P[4:PLACE_APPROACH] 200mm/sec CNT50 ;</div>
                    <div><span className="text-slate-600">15:</span>  J P[1:HOME] 100% FINE ;</div>
                    <div className="text-slate-500 font-bold mt-1">/POS</div>
                  </div>
                </div>

                <div className="mt-4 p-3 bg-emerald-50 rounded border border-emerald-200 text-[11px] text-emerald-900">
                  ✅ <strong>编程安全守则</strong>：所有靠近工件的下降动作必须用 <strong>L (直线)</strong>，抓放料点必须为 <strong>FINE</strong>，离开后方可切换高速 <strong>J + CNT</strong>。
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: 离线仿真工程流程与 DCS */}
        {activeTab === 'workflow' && (
          <div className="space-y-6">
            {/* Step-by-step workflow */}
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
              <h4 className="text-base font-bold text-slate-900 mb-1 flex items-center gap-2">
                <Workflow className="w-5 h-5 text-blue-600" />
                ROBOGUIDE 数字化工程工作流五部曲
              </h4>
              <p className="text-xs text-slate-500 mb-6">
                在真实工程项目中，工程师绝不在物理现场直接示教复杂轨迹，而是通过 ROBOGUIDE 完成全数字孪生验证。
              </p>

              <div className="grid md:grid-cols-5 gap-3">
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg relative flex flex-col justify-between">
                  <div>
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center mb-2">1</span>
                    <h5 className="font-bold text-slate-800 text-xs mb-1">工作站搭建</h5>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      导入车间 CAD/STEP 数模，摆放机器人基座、安全围栏、传送带与加工中心机床。
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg relative flex flex-col justify-between">
                  <div>
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center mb-2">2</span>
                    <h5 className="font-bold text-slate-800 text-xs mb-1">选型与夹具 (EOAT)</h5>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      核算末端执行器重量与惯量 (Payload Check)，标定仿真工具中心点 TCP (Tool0~Tool9)。
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg relative flex flex-col justify-between">
                  <div>
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center mb-2">3</span>
                    <h5 className="font-bold text-slate-800 text-xs mb-1">可达性与轨迹示教</h5>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      自动验证工作空间包络面 (Reachable Envelope)，避免奇异点与关节极限报警 (Limit Over)。
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg relative flex flex-col justify-between">
                  <div>
                    <span className="w-6 h-6 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center mb-2">4</span>
                    <h5 className="font-bold text-slate-800 text-xs mb-1">干涉检测与 DCS 配置</h5>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      开启 3D 碰撞检测对 (Collision Pair)，设置双重安全检查 (DCS) 限制机器人绝对不可飞出围栏。
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg relative flex flex-col justify-between">
                  <div>
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-bold flex items-center justify-center mb-2">5</span>
                    <h5 className="font-bold text-slate-800 text-xs mb-1">节拍优化与程序下发</h5>
                    <p className="text-[11px] text-slate-500 leading-relaxed">
                      评估单件生产节拍 (Cycle Time Profiler)，编译输出 .TP 文件并直接以太网传输至真实控制柜。
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* DCS Safety Deep Dive */}
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-amber-50 text-amber-600 rounded border border-amber-200">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">
                    DCS (Dual Check Safety 双重安全检查系统) 核心机制
                  </h4>
                  <p className="text-xs text-slate-500">
                    发那科业界知名的安全保障功能，基于双 CPU 硬件交叉校验，取代了大量昂贵的机械限位块。
                  </p>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 bg-slate-50 rounded border border-slate-200">
                  <span className="font-bold text-slate-900 block mb-1">1. 空间位置检查 (Cartesian Position Check)</span>
                  <p className="text-slate-600 leading-relaxed">
                    在虚拟空间建立三维多边形立方体（禁止进入区或限制在内区）。一旦机器人的法兰或夹具模型边缘侵入，安全回路在 4ms 内切断伺服抱闸。
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded border border-slate-200">
                  <span className="font-bold text-slate-900 block mb-1">2. 关节角度与速度限制 (Joint Speed Check)</span>
                  <p className="text-slate-600 leading-relaxed">
                    独立监视各个关节的角速度。当检测到速度超标（如操作人员进入协同区域时限制在 250mm/s），立即实施 Category 0/1 急停。
                  </p>
                </div>

                <div className="p-4 bg-slate-50 rounded border border-slate-200">
                  <span className="font-bold text-slate-900 block mb-1">3. 工具姿态与包络球检查 (Tool Center Point Envelope)</span>
                  <p className="text-slate-600 leading-relaxed">
                    将复杂的焊枪或打磨头包覆在数个球体 (Spheres) 碰撞模型中，兼顾计算开销与最高安全冗余度。
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: 报警代码诊断手册 */}
        {activeTab === 'alarms' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <div>
                  <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                    FANUC 机器人常见报警诊断与快速排故词典
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    点击对应报警卡片即可获取故障成因与官方标准排查流程。
                  </p>
                </div>

                {/* Search Bar */}
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="输入报警代码或关键字 (如 SRVO)..."
                    value={alarmSearch}
                    onChange={(e) => setAlarmSearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs outline-none focus:border-blue-500 focus:bg-white transition-colors"
                  />
                </div>
              </div>

              {/* Grid of alarms */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
                {filteredAlarms.map((alarm) => (
                  <div
                    key={alarm.code}
                    onClick={() => setSelectedAlarm(alarm)}
                    className={`p-4 rounded-lg border text-left cursor-pointer transition-all hover:shadow-md ${
                      selectedAlarm?.code === alarm.code
                        ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-500'
                        : 'border-slate-200 bg-white hover:border-blue-300'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-slate-900 text-white">
                        {alarm.code}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">{alarm.category}</span>
                    </div>
                    <div className="font-bold text-slate-800 text-xs mb-1 line-clamp-1">{alarm.name}</div>
                    <p className="text-[11px] text-slate-500 line-clamp-2 leading-relaxed">
                      {alarm.description}
                    </p>
                  </div>
                ))}
              </div>

              {/* Selected Alarm Modal / Inspection Panel */}
              {selectedAlarm && (
                <div className="mt-6 p-5 bg-slate-900 text-white rounded-lg border border-slate-800 space-y-3 font-mono">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-red-600 text-white text-xs font-bold rounded">
                        {selectedAlarm.code}
                      </span>
                      <span className="text-slate-300 font-bold text-xs">{selectedAlarm.name}</span>
                    </div>
                    <button 
                      onClick={() => setSelectedAlarm(null)}
                      className="text-slate-400 hover:text-white text-xs font-sans"
                    >
                      关闭 ×
                    </button>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="text-amber-400 font-bold">【报警机理与诱因】</span>
                      <p className="text-slate-300 font-sans mt-0.5 text-xs leading-relaxed">
                        {selectedAlarm.description}
                      </p>
                    </div>

                    <div>
                      <span className="text-emerald-400 font-bold">【现场推荐排故对策】</span>
                      <p className="text-slate-200 font-sans mt-0.5 text-xs leading-relaxed bg-black/40 p-3 rounded border border-slate-800">
                        {selectedAlarm.solution}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
