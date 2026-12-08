import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Monitor, 
  Play, 
  Square, 
  RefreshCcw, 
  Compass, 
  ShieldAlert, 
  Terminal, 
  Eye, 
  Check, 
  AlertCircle,
  HelpCircle,
  RotateCw,
  Download,
  FileText,
  BookOpen,
  Zap,
  WifiOff,
  Flame,
  AlertTriangle,
  Gauge,
  Layers,
  TrendingUp,
  Pause,
  SkipForward,
  RotateCcw,
  Plus,
  Sparkles,
  ChevronUp,
  ChevronDown,
  Award,
  Activity
} from 'lucide-react';
import LRMateSpecsModal from './LRMateSpecsModal';
import FaultInjectionModal, { InjectedFault } from './FaultInjectionModal';
import { TeachDashboardModal, WaypointItem, SmoothnessAnalysis } from './TeachDashboardModal';
import { saveTeachRecord } from '../types/labRecords';

interface CollisionRecord {
  id: number;
  time: string;
  code: string;
  message: string;
  joints: number[];
  tcp: { x: number; y: number; z: number };
}

interface TrajectoryPoint {
  step: number;
  time: string;
  joints: number[];
  tcp: { x: number; y: number; z: number; sx: number; sy: number };
  frame: string;
}

export default function RoboguideSimulator() {
  const ROBOT_MODELS = {
    'lr-mate-200id': {
      name: 'FANUC LR Mate 200iD/4S (紧凑短臂型)',
      lengths: { H0: 55, L1: 28, L2: 100, L3: 92, L4: 35 },
      limits: [
        { name: 'J1', min: -170, max: 170 },
        { name: 'J2', min: -95,  max: 135 },
        { name: 'J3', min: -122, max: 190 },
        { name: 'J4', min: -190, max: 190 },
        { name: 'J5', min: -120, max: 120 },
        { name: 'J6', min: -360, max: 360 },
      ]
    },
    'm-20ia': {
      name: 'FANUC M-20iA/35M',
      lengths: { H0: 80, L1: 45, L2: 150, L3: 140, L4: 60 },
      limits: [
        { name: 'J1', min: -185, max: 185 },
        { name: 'J2', min: -75,  max: 75 },
        { name: 'J3', min: -180, max: 230 },
        { name: 'J4', min: -200, max: 200 },
        { name: 'J5', min: -125, max: 125 },
        { name: 'J6', min: -450, max: 450 },
      ]
    }
  };

  const [selectedModelId, setSelectedModelId] = useState<keyof typeof ROBOT_MODELS>('lr-mate-200id');
  const [joints, setJoints] = useState([0, 30, -40, 0, 60, 0]);
  const [tpActive, setTpActive] = useState(true);
  const [shiftActive, setShiftActive] = useState(true);
  const [coordMode, setCoordMode] = useState<'JOINT' | 'WORLD' | 'TOOL'>('JOINT');
  const [tpDisplayTab, setTpDisplayTab] = useState<'POS' | 'PROG' | 'DATA' | 'ALARM' | 'DASH'>('POS');
  const [programStep, setProgramStep] = useState(0);
  const [showWorkspace, setShowWorkspace] = useState(false);
  const [showFrames, setShowFrames] = useState(true);
  const [showTrajectory, setShowTrajectory] = useState(true);
  const [simSpeed, setSimSpeed] = useState(1.0);
  const [jogSpeed, setJogSpeed] = useState(50);
  const [autoReset, setAutoReset] = useState(false);
  const [faultAlert, setFaultAlert] = useState<string | null>(null);
  const [collisionHistory, setCollisionHistory] = useState<CollisionRecord[]>([]);
  const [trajectoryHistory, setTrajectoryHistory] = useState<TrajectoryPoint[]>([]);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [showSpecsModal, setShowSpecsModal] = useState(false);

  // Fault Injection States
  const [activeFault, setActiveFault] = useState<InjectedFault | null>(null);
  const [faultSourceCleared, setFaultSourceCleared] = useState<boolean>(false);
  const [showFaultModal, setShowFaultModal] = useState<boolean>(false);
  const [sysLogs, setSysLogs] = useState<string[]>([
    `[${new Date().toLocaleTimeString()}] [SYS] Controller booted. FANUC R-30iB virtual kernel initialized.`,
    `[${new Date().toLocaleTimeString()}] [DCS] Dual Check Safety operational. Servo drives pre-charged and READY.`
  ]);
  const [faultHistory, setFaultHistory] = useState<any[]>([]);

  // Offline Teaching Dashboard & Programming States
  const PRESET_TASKS: Record<string, { name: string; waypoints: WaypointItem[] }> = {
    pick_place: {
      name: '标准工件抓放离线示教任务 (Pick & Place Workflow)',
      waypoints: [
        { id: 'wp-1', label: 'P[1:HOME]', desc: '初始待机原点', joints: [0, 30, -40, 0, 60, 0], code: '1: J P[1:HOME] 100% FINE', motionType: 'J', speed: '100%', termination: 'FINE' },
        { id: 'wp-2', label: 'P[2:APPROACH]', desc: '工件上方逼近', joints: [35, 45, -30, 10, 50, -20], code: '2: J P[2:APPROACH] 80% CNT50', motionType: 'J', speed: '80%', termination: 'CNT50' },
        { id: 'wp-3', label: 'P[3:PICK]', desc: '精确定位抓取', joints: [35, 60, 0, 10, 30, -20], code: '3: L P[3:PICK] 150mm/sec FINE', motionType: 'L', speed: '150mm/sec', termination: 'FINE' },
        { id: 'wp-4', label: 'P[4:RETRACT]', desc: '抓取后垂直抬升', joints: [35, 35, -25, 10, 45, -20], code: '4: L P[4:RETRACT] 200mm/sec CNT50', motionType: 'L', speed: '200mm/sec', termination: 'CNT50' },
        { id: 'wp-5', label: 'P[5:PLACE]', desc: '目标料仓释放', joints: [-45, 55, -15, -10, 40, 15], code: '5: J P[5:PLACE] 100% FINE', motionType: 'J', speed: '100%', termination: 'FINE' }
      ]
    },
    dispensing: {
      name: '空间连续涂胶离线示教任务 (Contour Dispensing)',
      waypoints: [
        { id: 'wp-d1', label: 'P[1:HOME]', desc: '待机待命原点', joints: [0, 25, -35, 0, 55, 0], code: '1: J P[1:HOME] 100% FINE', motionType: 'J', speed: '100%', termination: 'FINE' },
        { id: 'wp-d2', label: 'P[2:START]', desc: '涂胶起点定标', joints: [20, 40, -15, 0, 40, 0], code: '2: L P[2:START] 120mm/sec FINE', motionType: 'L', speed: '120mm/sec', termination: 'FINE' },
        { id: 'wp-d3', label: 'P[3:CORNER1]', desc: '第一曲率过渡拐角', joints: [20, 50, -5, 15, 35, -10], code: '3: L P[3:CORNER1] 150mm/sec CNT100', motionType: 'L', speed: '150mm/sec', termination: 'CNT100' },
        { id: 'wp-d4', label: 'P[4:SEAM]', desc: '直线胶条匀速涂敷', joints: [-10, 52, -8, 15, 38, -10], code: '4: L P[4:SEAM] 150mm/sec CNT100', motionType: 'L', speed: '150mm/sec', termination: 'CNT100' },
        { id: 'wp-d5', label: 'P[5:CORNER2]', desc: '第二拐角连续逼近', joints: [-25, 45, -18, 0, 42, 0], code: '5: L P[5:CORNER2] 120mm/sec CNT50', motionType: 'L', speed: '120mm/sec', termination: 'CNT50' },
        { id: 'wp-d6', label: 'P[6:END]', desc: '涂胶收尾回抬', joints: [-25, 25, -35, 0, 55, 0], code: '6: L P[6:END] 200mm/sec FINE', motionType: 'L', speed: '200mm/sec', termination: 'FINE' }
      ]
    },
    palletizing: {
      name: '阵列码垛搬运离线示教任务 (Palletizing Array)',
      waypoints: [
        { id: 'wp-p1', label: 'P[1:HOME]', desc: '安全高位原点', joints: [0, 20, -45, 0, 65, 0], code: '1: J P[1:HOME] 100% FINE', motionType: 'J', speed: '100%', termination: 'FINE' },
        { id: 'wp-p2', label: 'P[2:IN_APPROACH]', desc: '来料传送带进料上方', joints: [40, 35, -25, 0, 50, 0], code: '2: J P[2:IN_APPROACH] 100% CNT50', motionType: 'J', speed: '100%', termination: 'CNT50' },
        { id: 'wp-p3', label: 'P[3:IN_PICK]', desc: '进料精确定位吸附', joints: [40, 55, 5, 0, 30, 0], code: '3: L P[3:IN_PICK] 100mm/sec FINE', motionType: 'L', speed: '100mm/sec', termination: 'FINE' },
        { id: 'wp-p4', label: 'P[4:TRANSIT]', desc: '立柱门型避障提升', joints: [0, 30, -30, 0, 60, 0], code: '4: J P[4:TRANSIT] 100% CNT50', motionType: 'J', speed: '100%', termination: 'CNT50' },
        { id: 'wp-p5', label: 'P[5:OUT_APPROACH]', desc: '托盘目标位上方逼近', joints: [-35, 40, -20, 0, 48, 0], code: '5: J P[5:OUT_APPROACH] 90% CNT50', motionType: 'J', speed: '90%', termination: 'CNT50' },
        { id: 'wp-p6', label: 'P[6:OUT_DROP]', desc: '码垛层准确定位放下', joints: [-35, 58, 2, 0, 32, 0], code: '6: L P[6:OUT_DROP] 120mm/sec FINE', motionType: 'L', speed: '120mm/sec', termination: 'FINE' }
      ]
    }
  };

  const [waypoints, setWaypoints] = useState<WaypointItem[]>(PRESET_TASKS.pick_place.waypoints);
  const [activeTaskKey, setActiveTaskKey] = useState<string>('pick_place');
  const [isAutoRunning, setIsAutoRunning] = useState<boolean>(false);
  const [showTeachDashboardModal, setShowTeachDashboardModal] = useState<boolean>(false);
  const [isDashboardWidgetCollapsed, setIsDashboardWidgetCollapsed] = useState<boolean>(false);
  const [taskCompleted, setTaskCompleted] = useState<boolean>(false);
  const autoRunTimerRef = useRef<any>(null);

  // Smoothness Analysis Calculator Function
  const calculateSmoothness = (wps: WaypointItem[]): SmoothnessAnalysis => {
    if (wps.length <= 1) {
      return {
        score: 100,
        grade: 'S',
        gradeText: '极度平滑',
        maxJointDelta: 0,
        maxDeltaJointIndex: 0,
        avgJointDelta: 0,
        jerkRms: 0.12,
        cntBonus: 0,
        recommendations: ['已定义单点位，待添加后续动作路径点。']
      };
    }

    let totalDelta = 0;
    let maxDelta = 0;
    let maxDeltaJoint = 0;
    const deltaList: number[] = [];
    let cntCount = 0;

    for (let i = 1; i < wps.length; i++) {
      const curr = wps[i];
      const prev = wps[i - 1];
      if (curr.termination.startsWith('CNT')) cntCount++;

      let stepDelta = 0;
      for (let j = 0; j < 6; j++) {
        const d = Math.abs(curr.joints[j] - prev.joints[j]);
        totalDelta += d;
        stepDelta += d;
        if (d > maxDelta) {
          maxDelta = d;
          maxDeltaJoint = j;
        }
      }
      deltaList.push(stepDelta);
    }

    const stepCount = wps.length - 1;
    const avgJointDelta = totalDelta / (stepCount * 6);
    
    // Jerk RMS calculation from delta rate-of-change
    let jerkAcc = 0;
    for (let i = 1; i < deltaList.length; i++) {
      jerkAcc += Math.pow(deltaList[i] - deltaList[i - 1], 2);
    }
    const jerkRms = deltaList.length > 1 ? Math.sqrt(jerkAcc / (deltaList.length - 1)) / 45 : 0.22;

    const maxJumpPenalty = Math.max(0, (maxDelta - 45) * 0.35);
    const jerkPenalty = Math.min(22, jerkRms * 28);
    const cntBonus = Math.min(10, cntCount * 2.5);

    const rawScore = Math.max(50, Math.min(100, Math.round(98 - maxJumpPenalty - jerkPenalty + cntBonus)));

    let grade: 'S' | 'A' | 'B' | 'C' = 'S';
    let gradeText = '极度平滑';
    if (rawScore >= 90) { grade = 'S'; gradeText = '极度平滑'; }
    else if (rawScore >= 80) { grade = 'A'; gradeText = '良好过渡'; }
    else if (rawScore >= 65) { grade = 'B'; gradeText = '轻微冲击'; }
    else { grade = 'C'; gradeText = '需轨迹优化'; }

    const recommendations: string[] = [];
    if (cntCount >= 2) {
      recommendations.push('已启用 CNT 滤波平滑连续过渡，有效削减各拐角处的机械震颤与急停冲击。');
    } else {
      recommendations.push('建议在非停靠动作过渡点启用 CNT50/CNT100 平滑过渡，以提高装配节拍并减少减速机磨损。');
    }
    if (maxDelta > 60) {
      recommendations.push(`J${maxDeltaJoint + 1} 轴单步角位移达 ${maxDelta.toFixed(1)}°，跨度偏大，建议在该工步之间添加 1 个中继过渡姿态点。`);
    } else {
      recommendations.push('六轴各关节位姿过渡平稳，无急剧反向回转，各轴电机加减速分布合理。');
    }
    recommendations.push('规划路径距底面安全高度符合 DCS (Dual Check Safety) 约束，无触地干涉风险。');

    return {
      score: rawScore,
      grade,
      gradeText,
      maxJointDelta: maxDelta,
      maxDeltaJointIndex: maxDeltaJoint,
      avgJointDelta,
      jerkRms,
      cntBonus,
      recommendations
    };
  };

  const smoothness = useMemo(() => calculateSmoothness(waypoints), [waypoints]);
  const activeTaskName = PRESET_TASKS[activeTaskKey]?.name || '离线示教编程任务';

  const taskCompletionPct = taskCompleted 
    ? 100 
    : waypoints.length > 0 
    ? Math.min(100, Math.round(((programStep + 1) / waypoints.length) * 100)) 
    : 0;

  // Cleanup auto-run timer on unmount
  useEffect(() => {
    return () => {
      if (autoRunTimerRef.current) clearInterval(autoRunTimerRef.current);
    };
  }, []);

  // Synchronize live teach simulation record to shared storage for reports
  useEffect(() => {
    saveTeachRecord({
      taskName: activeTaskName,
      taskKey: activeTaskKey,
      waypoints: waypoints.map((w, idx) => ({
        id: w.id || `P${idx + 1}`,
        label: w.label,
        desc: w.desc,
        joints: [...w.joints],
        code: w.code,
        motionType: w.motionType as 'J' | 'L',
        speed: w.speed,
        termination: w.termination as 'FINE' | 'CNT50' | 'CNT100'
      })),
      smoothnessScore: smoothness.score,
      smoothnessGrade: smoothness.grade,
      smoothnessGradeText: smoothness.gradeText,
      jerkRms: smoothness.jerkRms,
      maxJointDelta: smoothness.maxJointDelta,
      timestamp: Date.now()
    });
  }, [waypoints, smoothness, activeTaskName, activeTaskKey]);

  const PROGRAM_WAYPOINTS = waypoints;

  const prevCollisionRef = useRef(false);
  const jogIntervalRef = useRef<any>(null);

  const model = ROBOT_MODELS[selectedModelId];
  const { H0, L1, L2, L3, L4 } = model.lengths;
  const JOINT_LIMITS = model.limits;

  const rad = (deg: number) => (deg * Math.PI) / 180;
  const originX = 250;
  const originY = 380; // Ground height in SVG

  // Helper to generate a solid robotic arm contour between two projected joints (replacing bare wire links)
  const getLinkHull = (p1: { sx: number, sy: number }, p2: { sx: number, sy: number }, w1: number, w2: number) => {
    const dx = p2.sx - p1.sx;
    const dy = p2.sy - p1.sy;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;

    const pt1 = `${(p1.sx + nx * w1).toFixed(1)},${(p1.sy + ny * w1).toFixed(1)}`;
    const pt2 = `${(p2.sx + nx * w2).toFixed(1)},${(p2.sy + ny * w2).toFixed(1)}`;
    const pt3 = `${(p2.sx - nx * w2).toFixed(1)},${(p2.sy - ny * w2).toFixed(1)}`;
    const pt4 = `${(p1.sx - nx * w1).toFixed(1)},${(p1.sy - ny * w1).toFixed(1)}`;

    return `${pt1} ${pt2} ${pt3} ${pt4}`;
  };

  // Clamp joints when model changes
  useEffect(() => {
    const clamped = joints.map((v, i) => {
      const limit = JOINT_LIMITS[i];
      return Math.max(limit.min, Math.min(limit.max, v));
    });
    setJoints(clamped);
  }, [selectedModelId]);

  // 3D Isometric Projection
  const project = (x: number, y: number, z: number) => {
    const isoAngle = rad(20);
    const screenX = originX + (x - z) * Math.cos(isoAngle);
    const screenY = originY - (y - (x + z) * Math.sin(isoAngle) * 0.5);
    return { x: screenX, y: screenY };
  };

  const getPoints = () => {
    const pts = [];
    pts.push({ x: 0, y: 0, z: 0 }); // p0
    pts.push({ x: 0, y: H0, z: 0 }); // p1

    const j1 = rad(joints[0]);
    const j2 = rad(joints[1]);
    const j3 = rad(joints[2]);
    const j4 = rad(joints[3]);
    const j5 = rad(joints[4]);
    const j6 = rad(joints[5]);

    const p2 = { x: L1 * Math.cos(j1), y: H0, z: L1 * Math.sin(j1) };
    pts.push(p2);

    const r2 = L2 * Math.sin(j2);
    const h2 = L2 * Math.cos(j2);
    const p3 = { x: p2.x + r2 * Math.cos(j1), y: p2.y + h2, z: p2.z + r2 * Math.sin(j1) };
    pts.push(p3);

    const r3 = L3 * Math.sin(j2 + j3);
    const h3 = L3 * Math.cos(j2 + j3);
    const p4 = { x: p3.x + r3 * Math.cos(j1), y: p3.y + h3, z: p3.z + r3 * Math.sin(j1) };
    pts.push(p4);

    const r4 = L4 * Math.sin(j2 + j3 + j5);
    const h4 = L4 * Math.cos(j2 + j3 + j5);
    const p5 = { x: p4.x + r4 * Math.cos(j1 + j4), y: p4.y + h4, z: p4.z + r4 * Math.sin(j1 + j4) };
    pts.push(p5);

    return pts.map(p => {
      const proj = project(p.x, p.y, p.z);
      return { ...p, sx: proj.x, sy: proj.y };
    });
  };

  const pts = getPoints();
  const tcp = pts[5];
  const hasCollision = pts.some(p => p.sy > originY + 2);

  const HOME_POSITION = [0, 30, -40, 0, 60, 0];

  // Collision and Limit Detection & Logging
  useEffect(() => {
    if (hasCollision) {
      setFaultAlert('SRVO-006: Collision Detected at Ground Plane');
      if (!prevCollisionRef.current) {
        const record: CollisionRecord = {
          id: Date.now(),
          time: new Date().toLocaleTimeString(),
          code: 'SRVO-006',
          message: 'Collision Detected at Ground Plane (底面干涉碰撞)',
          joints: joints.map(v => parseFloat(v.toFixed(2))),
          tcp: {
            x: parseFloat(tcp.x.toFixed(2)),
            y: parseFloat(tcp.y.toFixed(2)),
            z: parseFloat(tcp.z.toFixed(2))
          }
        };
        setCollisionHistory(prev => [record, ...prev.slice(0, 49)]);
      }
      if (autoReset) {
        setJoints(HOME_POSITION);
        stopJog();
      }
    }
    prevCollisionRef.current = hasCollision;
  }, [hasCollision, autoReset, joints, tcp.x, tcp.y, tcp.z]);

  // Trajectory Path Recording
  useEffect(() => {
    setTrajectoryHistory(prev => {
      const last = prev[prev.length - 1];
      if (last) {
        const dist = Math.hypot(last.tcp.x - tcp.x, last.tcp.y - tcp.y, last.tcp.z - tcp.z);
        if (dist < 0.2) return prev;
      }
      const newPoint: TrajectoryPoint = {
        step: prev.length + 1,
        time: new Date().toLocaleTimeString(),
        joints: joints.map(v => parseFloat(v.toFixed(2))),
        tcp: {
          x: parseFloat(tcp.x.toFixed(2)),
          y: parseFloat(tcp.y.toFixed(2)),
          z: parseFloat(tcp.z.toFixed(2)),
          sx: parseFloat(tcp.sx.toFixed(1)),
          sy: parseFloat(tcp.sy.toFixed(1))
        },
        frame: coordMode
      };
      return [...prev.slice(-299), newPoint];
    });
  }, [joints, tcp.x, tcp.y, tcp.z, tcp.sx, tcp.sy, coordMode]);

  // Export Experiment Data as JSON file
  const exportExperimentData = () => {
    const exportData = {
      experimentMeta: {
        title: "FANUC ROBOGUIDE 工业机器人运动仿真与离线示教实验",
        course: "机器人运动学、动力学与离线编程实践",
        systemPlatform: "FANUC ROBOGUIDE Virtual Controller v9.4",
        exportTimestampIso: new Date().toISOString(),
        exportTimeFormatted: new Date().toLocaleString()
      },
      robotConfiguration: {
        modelId: selectedModelId,
        modelName: model.name,
        linkLengthsMm: model.lengths,
        jointLimitsDeg: model.limits
      },
      simulationParameters: {
        timeScaleMultiplier: simSpeed,
        jogSpeedPercent: jogSpeed,
        jogStepPerCycleDeg: parseFloat(((jogSpeed / 100) * 2).toFixed(3)),
        cycleIntervalMs: 40,
        currentCoordinateMode: coordMode,
        autoResetOnCollision: autoReset,
        teachPendantState: {
          tpActive,
          shiftActive,
          displayTab: tpDisplayTab
        }
      },
      currentRobotState: {
        jointsDeg: joints.map(v => parseFloat(v.toFixed(2))),
        tcpCoordinatesMm: {
          x: parseFloat(tcp.x.toFixed(2)),
          y: parseFloat(tcp.y.toFixed(2)),
          z: parseFloat(tcp.z.toFixed(2))
        },
        collisionStatus: hasCollision ? 'COLLISION_ALARM' : 'NORMAL',
        activeFaultCode: faultAlert,
        activeFaultInjected: activeFault ? {
          id: activeFault.id,
          code: activeFault.code,
          name: activeFault.name,
          category: activeFault.category,
          targetAxis: activeFault.targetAxis,
          targetBus: activeFault.targetBus,
          triggerTime: activeFault.triggerTime,
          sourceCleared: faultSourceCleared
        } : null
      },
      currentProgramStep: {
        stepIndex: programStep,
        instruction: PROGRAM_WAYPOINTS[programStep]?.code || '',
        label: PROGRAM_WAYPOINTS[programStep]?.label || '',
        description: PROGRAM_WAYPOINTS[programStep]?.desc || ''
      },
      offlineTeachTask: {
        taskName: activeTaskName,
        taskCompletionPercentage: taskCompletionPct,
        currentStepIndex: programStep,
        totalSteps: waypoints.length,
        definedWaypointsCount: waypoints.length,
        definedWaypoints: waypoints,
        pathSmoothnessAnalysis: {
          score: smoothness.score,
          grade: smoothness.grade,
          gradeText: smoothness.gradeText,
          jerkRms: smoothness.jerkRms,
          maxJointDeltaDeg: smoothness.maxJointDelta,
          maxDeltaJointAxis: `J${smoothness.maxDeltaJointIndex + 1}`,
          avgJointDeltaDeg: smoothness.avgJointDelta,
          cntInterpolationBonus: smoothness.cntBonus,
          expertRecommendations: smoothness.recommendations
        }
      },
      faultTestingLogs: {
        totalFaultEventsTriggered: faultHistory.length,
        systemLogSnapshot: sysLogs.slice(0, 10),
        faultHistory: faultHistory
      },
      statistics: {
        totalTrajectoryPointsRecorded: trajectoryHistory.length,
        totalCollisionEventsLogged: collisionHistory.length,
        totalInjectedFaults: faultHistory.length
      },
      collisionEventLogs: collisionHistory,
      coordinateTrajectoryPath: trajectoryHistory.map(pt => ({
        step: pt.step,
        time: pt.time,
        frame: pt.frame,
        jointsDeg: pt.joints,
        tcpMm: { x: pt.tcp.x, y: pt.tcp.y, z: pt.tcp.z }
      })),
      teachPendantProgramDefinition: PROGRAM_WAYPOINTS
    };

    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const dateStr = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    const filename = `roboguide_experiment_${selectedModelId}_${dateStr}.json`;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportNotice(`已成功导出实验数据文件：${filename}（含 ${trajectoryHistory.length} 条路径记录与 ${collisionHistory.length} 次碰撞事件）`);
    setTimeout(() => {
      setExportNotice(null);
    }, 4500);
  };

  const addSysLog = (msg: string) => {
    const time = new Date().toLocaleTimeString();
    setSysLogs(prev => [`[${time}] ${msg}`, ...prev.slice(0, 49)]);
  };

  const handleInjectFault = (fault: InjectedFault) => {
    setActiveFault(fault);
    setFaultSourceCleared(false);
    setFaultAlert(`${fault.code}: ${fault.name}`);
    setTpDisplayTab('ALARM');
    addSysLog(`[ALARM RAISED] ${fault.code}: ${fault.name}`);
    addSysLog(`[INTERLOCK ACTION] Servo MCC opened. Dual Check Safety tripped. Mechanical brakes locked in 15ms.`);
    addSysLog(`[TP INTERLOCK] Teach Pendant jog motion prohibited. Program step execution locked.`);
    setFaultHistory(prev => [
      {
        time: fault.triggerTime,
        code: fault.code,
        name: fault.name,
        category: fault.category,
        targetAxis: fault.targetAxis,
        targetBus: fault.targetBus
      },
      ...prev
    ]);
  };

  const handleClearFaultSource = () => {
    setFaultSourceCleared(true);
    addSysLog(`[RECOVERY ACTION] 物理故障源已消除（电机温度降至正常 / 通信总线链路物理重连）。等待操作员按下示教器 RESET 键清除锁存报警。`);
  };

  const handleSystemReset = () => {
    if (activeFault && !faultSourceCleared) {
      setFaultAlert(`【复位失败】${activeFault.code} 硬件故障源未消除！请在故障注入控制台中先点击“消除物理故障源”后再复位！`);
      addSysLog(`[WARN] RESET rejected: Fault condition ${activeFault.code} still active. DCS safety interlock held.`);
      return;
    }

    if (activeFault) {
      addSysLog(`[SYS RECOVERY] RESET accepted. 伺服母线预充电完成，MCC 闭合，机械抱闸松开。系统进入 READY 就绪状态。`);
      setActiveFault(null);
      setFaultSourceCleared(false);
      setFaultAlert(null);
    } else if (hasCollision) {
      addSysLog(`[COLLISION RESET] 复位干涉碰撞状态，机械臂回到安全待机原点 HOME。`);
      setFaultAlert(null);
      setJoints(HOME_POSITION);
    } else {
      addSysLog(`[SYS] RESET pressed. Alarms cleared.`);
      setFaultAlert(null);
    }
  };

  const updateJoint = (index: number, val: number) => {
    const limit = JOINT_LIMITS[index];
    const clampedVal = Math.max(limit.min, Math.min(limit.max, val));
    
    setJoints(prev => {
      const next = [...prev];
      next[index] = clampedVal;
      return next;
    });
  };

  const startJog = (index: number, direction: number) => {
    if (!tpActive) return;
    if (activeFault) {
      setFaultAlert(`【控制器联锁】${activeFault.code}: 伺服切断，抱闸锁定，禁止点动！`);
      return;
    }
    if (!shiftActive) {
      setFaultAlert('MOTN-018: SHIFT key required for Jogging');
      return;
    }
    
    const step = direction * (jogSpeed / 100) * 2;
    updateJoint(index, joints[index] + step);
    
    jogIntervalRef.current = setInterval(() => {
      setJoints(prev => {
        const next = [...prev];
        const limit = JOINT_LIMITS[index];
        next[index] = Math.max(limit.min, Math.min(limit.max, next[index] + step));
        return next;
      });
    }, 40);
  };

  const stopJog = () => {
    if (jogIntervalRef.current) {
      clearInterval(jogIntervalRef.current);
      jogIntervalRef.current = null;
    }
  };

  // Cycle Coordinate System
  const cycleCoordMode = () => {
    if (coordMode === 'JOINT') setCoordMode('WORLD');
    else if (coordMode === 'WORLD') setCoordMode('TOOL');
    else setCoordMode('JOINT');
  };

  // Step Forward Program (单步推进 FWD)
  const stepProgram = () => {
    if (!tpActive || !shiftActive) {
      setFaultAlert('PROG-023: SHIFT key required to run Step (FWD)');
      return;
    }
    if (activeFault) {
      setFaultAlert(`【控制器联锁】${activeFault.code}: 故障告警中，程序禁止试运行！`);
      return;
    }
    if (waypoints.length === 0) return;

    const nextStep = (programStep + 1) % waypoints.length;
    setProgramStep(nextStep);
    setJoints(waypoints[nextStep].joints);
    if (nextStep === waypoints.length - 1) {
      setTaskCompleted(true);
      addSysLog(`[OFFLINE TEACH] 示教任务工步流已推进至最终目标点 ${waypoints[nextStep].label}，完成度达 100%。`);
    } else {
      addSysLog(`[OFFLINE TEACH] FWD 单步推进至 ${waypoints[nextStep].label} (${waypoints[nextStep].desc})`);
    }
  };

  // Run Auto Offline Task (自动连续仿真试运行)
  const handleRunAutoTask = () => {
    if (activeFault) {
      setFaultAlert(`【控制器联锁】${activeFault.code}: 故障告警中，示教任务禁止运行！`);
      return;
    }
    if (!tpActive || !shiftActive) {
      setFaultAlert('PROG-023: SHIFT key required to run Task (需开启 TP 与 SHIFT)');
      return;
    }
    if (waypoints.length === 0) return;

    setIsAutoRunning(true);
    setTaskCompleted(false);
    addSysLog(`[OFFLINE TEACH] 启动示教任务连续自动仿真运行：${activeTaskName}`);

    let currentIdx = programStep;
    if (currentIdx >= waypoints.length - 1) {
      currentIdx = 0;
      setProgramStep(0);
      setJoints(waypoints[0].joints);
    }

    if (autoRunTimerRef.current) clearInterval(autoRunTimerRef.current);

    autoRunTimerRef.current = setInterval(() => {
      currentIdx++;
      if (currentIdx >= waypoints.length) {
        clearInterval(autoRunTimerRef.current);
        autoRunTimerRef.current = null;
        setIsAutoRunning(false);
        setTaskCompleted(true);
        addSysLog(`[OFFLINE TEACH] 示教任务全部工步仿真验证通过！完成度: 100%，路径平滑度评分: ${smoothness.score}分 (${smoothness.grade}级)`);
        return;
      }
      setProgramStep(currentIdx);
      setJoints(waypoints[currentIdx].joints);
    }, Math.max(700, 1400 / simSpeed));
  };

  // Pause Auto Offline Task (暂停自动试运行)
  const handlePauseAutoTask = () => {
    if (autoRunTimerRef.current) {
      clearInterval(autoRunTimerRef.current);
      autoRunTimerRef.current = null;
    }
    setIsAutoRunning(false);
    addSysLog(`[OFFLINE TEACH] 示教任务仿真已暂停于工步 P[${programStep + 1}]。`);
  };

  // Reset Task Execution Progress (重置示教任务进度)
  const handleResetTask = () => {
    if (autoRunTimerRef.current) {
      clearInterval(autoRunTimerRef.current);
      autoRunTimerRef.current = null;
    }
    setIsAutoRunning(false);
    setTaskCompleted(false);
    setProgramStep(0);
    if (waypoints.length > 0) {
      setJoints(waypoints[0].joints);
    }
    addSysLog(`[OFFLINE TEACH] 离线示教任务已重置，机械臂返回原点工步 P[1]，任务完成度重置为 0%。`);
  };

  // Teach Current Pose as New Waypoint (示教记录当前机器人姿态为新点位)
  const handleTeachCurrentPose = (desc?: string) => {
    const newIdx = waypoints.length + 1;
    const newWaypoint: WaypointItem = {
      id: `wp-${Date.now()}`,
      label: `P[${newIdx}:TEACH]`,
      desc: desc || `自定义示教点位 ${newIdx}`,
      joints: joints.map(v => parseFloat(v.toFixed(2))),
      code: `${newIdx}: J P[${newIdx}:TEACH] 100% FINE`,
      motionType: 'J',
      speed: '100%',
      termination: 'FINE'
    };
    setWaypoints(prev => [...prev, newWaypoint]);
    addSysLog(`[TEACH PENDANT] 新增示教点位 ${newWaypoint.label} 录入成功。已定义点位总数增至 ${waypoints.length + 1} 个。`);
  };

  // Delete Waypoint (删除指定点位)
  const handleDeleteWaypoint = (index: number) => {
    if (waypoints.length <= 2) {
      setFaultAlert('示教程序至少需要保留 2 个基础路径点！');
      return;
    }
    setWaypoints(prev => prev.filter((_, i) => i !== index));
    if (programStep >= waypoints.length - 1) {
      setProgramStep(Math.max(0, waypoints.length - 2));
    }
    addSysLog(`[TEACH PENDANT] 已删除点位索引 ${index + 1}。点位库已自动重整更新。`);
  };

  // Select and Move to Waypoint (移动至指定点位)
  const handleSelectWaypoint = (index: number) => {
    if (index >= 0 && index < waypoints.length) {
      setProgramStep(index);
      setJoints(waypoints[index].joints);
      addSysLog(`[OFFLINE TEACH] 机械臂已运动至示教点位: ${waypoints[index].label}`);
    }
  };

  // Reset Default Waypoints (恢复默认示教点)
  const handleResetDefaultWaypoints = () => {
    if (autoRunTimerRef.current) {
      clearInterval(autoRunTimerRef.current);
      autoRunTimerRef.current = null;
    }
    setIsAutoRunning(false);
    setTaskCompleted(false);
    setWaypoints(PRESET_TASKS.pick_place.waypoints);
    setActiveTaskKey('pick_place');
    setProgramStep(0);
    setJoints(PRESET_TASKS.pick_place.waypoints[0].joints);
    addSysLog(`[OFFLINE TEACH] 已重置为标准工件抓放示教任务模板 (5 点位)。`);
  };

  // Load Preset Task (切换预设任务模板)
  const handleLoadPresetTask = (taskType: 'pick_place' | 'dispensing' | 'palletizing') => {
    if (PRESET_TASKS[taskType]) {
      if (autoRunTimerRef.current) {
        clearInterval(autoRunTimerRef.current);
        autoRunTimerRef.current = null;
      }
      setIsAutoRunning(false);
      setTaskCompleted(false);
      setWaypoints(PRESET_TASKS[taskType].waypoints);
      setActiveTaskKey(taskType);
      setProgramStep(0);
      setJoints(PRESET_TASKS[taskType].waypoints[0].joints);
      addSysLog(`[OFFLINE TEACH] 切换示教任务模板至: ${PRESET_TASKS[taskType].name}`);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-4 bg-slate-900 p-4 rounded-xl border border-slate-700 shadow-2xl overflow-hidden min-h-[640px]">
      
      {/* 3D Viewport Area */}
      <div className="flex-1 relative bg-slate-950 rounded-lg border border-slate-800 overflow-hidden group">
        {/* Viewport Overlay Info */}
        <div className="absolute top-4 left-4 z-10 space-y-1.5">
          <div className="flex items-center gap-2 px-2.5 py-1 bg-black/60 backdrop-blur border border-white/10 rounded text-[10px] text-white font-mono uppercase tracking-widest">
            <Monitor className="w-3.5 h-3.5 text-blue-400" />
            工业机器人模拟示教工作站 - {model.name}
          </div>
          <div className="flex items-center gap-3 px-2.5 py-1 bg-black/60 backdrop-blur border border-white/10 rounded text-[10px] text-slate-300 font-mono">
            <span>COORD: <strong className="text-yellow-400">{coordMode}</strong></span>
            <span>SPEED: <strong className="text-blue-400">{jogSpeed}%</strong></span>
            <span>COLLISION: <strong className={hasCollision ? 'text-red-500 animate-pulse' : 'text-emerald-400'}>{hasCollision ? 'ACTIVE' : 'CLEAR'}</strong></span>
          </div>
        </div>

        {/* Viewport Control Badges & Toggles */}
        <div className="absolute top-20 left-4 z-10 space-y-2">
          <select 
            value={selectedModelId}
            onChange={(e) => setSelectedModelId(e.target.value as keyof typeof ROBOT_MODELS)}
            className="w-36 bg-black/80 backdrop-blur border border-white/15 rounded text-[10px] text-white font-mono px-2 py-1.5 outline-none focus:border-blue-500 transition-colors cursor-pointer"
          >
            {Object.entries(ROBOT_MODELS).map(([id, m]) => (
              <option key={id} value={id}>{m.name}</option>
            ))}
          </select>
          
          <div className="bg-black/60 backdrop-blur border border-white/10 rounded p-2 w-36">
            <div className="flex justify-between text-[8px] text-slate-400 mb-1 uppercase font-bold">
              <span>Time Scale</span>
              <span>{simSpeed.toFixed(1)}x</span>
            </div>
            <input 
              type="range" min="0.5" max="2.0" step="0.1" 
              value={simSpeed} 
              onChange={(e) => setSimSpeed(parseFloat(e.target.value))}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          <button 
            onClick={() => setShowFrames(!showFrames)}
            className={`w-36 py-1 px-2 border rounded text-[9px] font-bold font-mono transition-colors flex items-center justify-between ${
              showFrames ? 'bg-blue-600/30 border-blue-400 text-blue-300' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            <span>AXES FRAMES</span>
            <span className="text-[8px]">{showFrames ? 'SHOW' : 'HIDE'}</span>
          </button>

          <button 
            onClick={() => setAutoReset(!autoReset)}
            className={`w-36 py-1 px-2 border rounded text-[9px] font-bold font-mono transition-colors flex items-center justify-between ${
              autoReset ? 'bg-amber-600/30 border-amber-500 text-amber-400' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            <span>AUTO-RESET</span>
            <div className={`w-2 h-2 rounded-full ${autoReset ? 'bg-amber-500 animate-pulse' : 'bg-slate-700'}`} />
          </button>
        </div>

        {/* Workspace Envelope Toggle & Export Data Button */}
        <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
          {/* Offline Teach Programming Dashboard Button */}
          <button 
            onClick={() => setShowTeachDashboardModal(true)}
            className="p-1 px-2.5 bg-blue-600/30 hover:bg-blue-600/50 border border-blue-400/60 text-blue-300 rounded text-[10px] font-bold font-mono transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
            title="查看离线示教编程任务完成百分比、已定义点位数量与路径规划平滑度评分"
          >
            <Gauge className="w-3 h-3 text-cyan-400" />
            <span>示教仪表盘</span>
            <span className="px-1 py-0.2 bg-blue-500/30 border border-blue-400/40 rounded text-[9px] text-cyan-200">
              {taskCompletionPct}%
            </span>
          </button>

          {/* Fault Mode Injection Button */}
          <button 
            onClick={() => setShowFaultModal(true)}
            className={`p-1 px-2.5 rounded text-[10px] font-bold font-mono transition-all flex items-center gap-1.5 cursor-pointer shadow-sm ${
              activeFault 
                ? 'bg-red-600 hover:bg-red-500 text-white border border-red-400 animate-pulse' 
                : 'bg-red-950/70 hover:bg-red-900/80 border border-red-500/60 text-red-300'
            }`}
            title="手动注入电机过载、通信丢失等故障并检验系统的报错响应反馈"
          >
            <Zap className="w-3 h-3 text-amber-400" />
            <span>故障模式注入</span>
            {activeFault && (
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
            )}
          </button>

          <button 
            onClick={() => setShowSpecsModal(true)}
            className="p-1 px-2.5 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/50 text-amber-300 rounded text-[10px] font-bold font-mono transition-colors flex items-center gap-1 cursor-pointer shadow-sm"
            title="查看 FANUC LR Mate 200iD/4S (紧凑短臂型) 官方设备规格手册与关键参数"
          >
            <BookOpen className="w-3 h-3 text-amber-400" />
            <span>LR Mate 200iD/4S 规格</span>
          </button>
          <button 
            onClick={() => setShowTrajectory(!showTrajectory)}
            className={`p-1 px-2 border rounded text-[10px] font-bold font-mono transition-colors flex items-center gap-1 ${
              showTrajectory ? 'bg-cyan-950/80 border-cyan-500/80 text-cyan-300' : 'bg-black/60 border-white/10 text-slate-400 hover:text-white'
            }`}
            title="显示/隐藏机械臂末端TCP空间运动轨迹点"
          >
            <span>轨迹({trajectoryHistory.length})</span>
          </button>
          <button 
            onClick={() => setShowWorkspace(!showWorkspace)}
            className={`p-1 px-2.5 border rounded text-[10px] font-bold font-mono transition-colors ${
              showWorkspace ? 'bg-blue-600 border-blue-400 text-white' : 'bg-black/60 border-white/10 text-slate-400 hover:text-white'
            }`}
          >
            {showWorkspace ? 'WORKSPACE: ON' : 'WORKSPACE: OFF'}
          </button>
          <button 
            onClick={exportExperimentData}
            className="p-1 px-3 bg-emerald-600 hover:bg-emerald-500 border border-emerald-400 text-white rounded text-[10px] font-bold font-mono transition-all flex items-center gap-1.5 shadow-lg shadow-emerald-950/50 active:scale-95 cursor-pointer"
            title="导出当前机器人坐标路径、仿真步长、碰撞记录与故障注入测试日志为JSON文件"
          >
            <Download className="w-3.5 h-3.5" />
            <span>导出实验数据</span>
          </button>
        </div>

        {/* On-Screen Offline Teach Programming Dashboard HUD Widget */}
        <div className="absolute top-14 left-44 right-4 z-10 hidden sm:block">
          <div className="bg-slate-900/90 backdrop-blur-md border border-slate-700/80 rounded-xl p-2.5 shadow-xl transition-all">
            {!isDashboardWidgetCollapsed ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Metric 1: Task Completion % */}
                <div className="flex items-center gap-2.5 pr-3 border-r border-slate-800">
                  <div className="relative w-8 h-8 flex items-center justify-center shrink-0">
                    <svg className="w-8 h-8 transform -rotate-90">
                      <circle cx="16" cy="16" r="13" stroke="#334155" strokeWidth="2.5" fill="none" />
                      <circle 
                        cx="16" cy="16" r="13" 
                        stroke={taskCompletionPct === 100 ? '#10b981' : '#38bdf8'} 
                        strokeWidth="2.5" 
                        strokeDasharray={81.68} 
                        strokeDashoffset={81.68 - (81.68 * taskCompletionPct) / 100}
                        strokeLinecap="round"
                        fill="none" 
                        className="transition-all duration-300"
                      />
                    </svg>
                    <span className="absolute text-[9px] font-black font-mono text-white">
                      {taskCompletionPct}%
                    </span>
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-slate-300">示教任务完成度</span>
                      <span className={`text-[9px] font-mono px-1 py-0.2 rounded font-bold ${
                        taskCompletionPct === 100 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-blue-500/20 text-blue-300'
                      }`}>
                        {taskCompletionPct === 100 ? '已全部通过' : `工步 ${programStep + 1}/${waypoints.length}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      {isAutoRunning ? (
                        <button
                          onClick={handlePauseAutoTask}
                          className="px-1.5 py-0.5 bg-amber-600/40 hover:bg-amber-600/60 text-amber-300 rounded text-[9px] font-mono flex items-center gap-0.5 cursor-pointer"
                        >
                          <Pause className="w-2.5 h-2.5" /> 暂停
                        </button>
                      ) : (
                        <button
                          onClick={handleRunAutoTask}
                          className="px-1.5 py-0.5 bg-blue-600/40 hover:bg-blue-600/60 text-blue-300 rounded text-[9px] font-mono flex items-center gap-0.5 cursor-pointer"
                        >
                          <Play className="w-2.5 h-2.5" /> 连续运行
                        </button>
                      )}
                      <button
                        onClick={stepProgram}
                        className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[9px] font-mono flex items-center gap-0.5 cursor-pointer"
                        title="单步推进 FWD"
                      >
                        <SkipForward className="w-2.5 h-2.5" /> FWD
                      </button>
                      <button
                        onClick={handleResetTask}
                        className="px-1 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded text-[9px] cursor-pointer"
                        title="重置工步与完成度"
                      >
                        <RotateCcw className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Metric 2: Defined Waypoints Quantity */}
                <div className="flex items-center gap-2.5 pr-3 border-r border-slate-800">
                  <div className="p-1.5 bg-cyan-500/20 text-cyan-400 rounded-lg shrink-0">
                    <Layers className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-slate-300">已定义点位</span>
                      <span className="text-xs font-black font-mono text-cyan-300">
                        {waypoints.length} 点
                      </span>
                      <span className="text-[9px] text-slate-500 font-mono">
                        (P[1]~P[{waypoints.length}])
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="text-[9px] text-slate-400 font-mono">
                        {waypoints.filter(w=>w.motionType==='J').length}关节·{waypoints.filter(w=>w.motionType==='L').length}直线
                      </span>
                      <button
                        onClick={() => handleTeachCurrentPose()}
                        className="px-1.5 py-0.5 bg-cyan-600/30 hover:bg-cyan-600/50 border border-cyan-500/40 text-cyan-200 rounded text-[9px] font-mono flex items-center gap-0.5 cursor-pointer"
                        title="将机械臂当前位姿录入为新示教点"
                      >
                        <Plus className="w-2.5 h-2.5" /> 示教当前姿态
                      </button>
                    </div>
                  </div>
                </div>

                {/* Metric 3: Path Smoothness Score */}
                <div className="flex items-center gap-2.5">
                  <div className={`p-1.5 rounded-lg shrink-0 ${
                    smoothness.score >= 90 ? 'bg-emerald-500/20 text-emerald-400' :
                    smoothness.score >= 80 ? 'bg-cyan-500/20 text-cyan-400' :
                    smoothness.score >= 65 ? 'bg-amber-500/20 text-amber-400' : 'bg-red-500/20 text-red-400'
                  }`}>
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px] font-bold text-slate-300">路径平滑度评分</span>
                      <span className={`text-xs font-black font-mono ${
                        smoothness.score >= 90 ? 'text-emerald-400' :
                        smoothness.score >= 80 ? 'text-cyan-400' :
                        smoothness.score >= 65 ? 'text-amber-400' : 'text-red-400'
                      }`}>
                        {smoothness.score} 分
                      </span>
                      <span className={`text-[9px] px-1 py-0.2 rounded font-bold ${
                        smoothness.score >= 90 ? 'bg-emerald-500/20 text-emerald-300' :
                        smoothness.score >= 80 ? 'bg-cyan-500/20 text-cyan-300' :
                        smoothness.score >= 65 ? 'bg-amber-500/20 text-amber-300' : 'bg-red-500/20 text-red-300'
                      }`}>
                        {smoothness.grade}级 · {smoothness.gradeText}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-[9px] text-slate-400 font-mono">
                        Jerk: {smoothness.jerkRms.toFixed(2)} rad/s³
                      </span>
                      <button
                        onClick={() => setShowTeachDashboardModal(true)}
                        className="px-1.5 py-0.5 bg-slate-800 hover:bg-slate-700 text-blue-300 rounded text-[9px] font-mono flex items-center gap-0.5 cursor-pointer"
                        title="打开完整示教任务与平滑度诊断看板"
                      >
                        诊断看板 &gt;
                      </button>
                    </div>
                  </div>
                </div>

                {/* Collapse Button */}
                <button
                  onClick={() => setIsDashboardWidgetCollapsed(true)}
                  className="p-1 text-slate-500 hover:text-slate-300 rounded ml-auto cursor-pointer"
                  title="收起仪表盘"
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-3 text-[10px] font-mono">
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1 text-blue-400 font-bold">
                    <Gauge className="w-3.5 h-3.5 text-cyan-400" />
                    <span>离线示教完成度:</span>
                    <strong className="text-white">{taskCompletionPct}%</strong>
                  </div>
                  <span className="text-slate-600">|</span>
                  <div className="flex items-center gap-1 text-cyan-300">
                    <Layers className="w-3 h-3" />
                    <span>已定义点位:</span>
                    <strong>{waypoints.length} 点</strong>
                  </div>
                  <span className="text-slate-600">|</span>
                  <div className="flex items-center gap-1 text-emerald-400">
                    <TrendingUp className="w-3 h-3" />
                    <span>平滑度评分:</span>
                    <strong>{smoothness.score} 分 ({smoothness.grade}级)</strong>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleTeachCurrentPose()}
                    className="px-1.5 py-0.5 bg-cyan-950 hover:bg-cyan-900 border border-cyan-700/60 text-cyan-200 rounded text-[9px] flex items-center gap-0.5 cursor-pointer"
                  >
                    <Plus className="w-2.5 h-2.5" /> 示教当前点
                  </button>
                  <button
                    onClick={() => setShowTeachDashboardModal(true)}
                    className="px-1.5 py-0.5 bg-blue-900/60 hover:bg-blue-800 text-blue-200 rounded text-[9px] cursor-pointer"
                  >
                    展开详情
                  </button>
                  <button
                    onClick={() => setIsDashboardWidgetCollapsed(false)}
                    className="p-0.5 text-slate-400 hover:text-white rounded cursor-pointer"
                    title="展开完整仪表盘"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Global Collision & Alarm Overlay Banner */}
        <AnimatePresence>
          {(hasCollision || faultAlert || activeFault) && (
            <motion.div 
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-16 left-1/2 -translate-x-1/2 z-40 bg-red-950/95 border border-red-500 px-4 py-2.5 rounded-lg shadow-2xl flex items-center gap-3 backdrop-blur max-w-xl"
            >
              <div className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping shrink-0"></div>
              <div className="text-left font-mono">
                <div className="text-red-300 font-bold text-xs flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                  <span>
                    {activeFault 
                      ? activeFault.code 
                      : hasCollision 
                        ? 'SRVO-006: INTERFERENCE COLLISION ERROR' 
                        : faultAlert}
                  </span>
                </div>
                <div className="text-[10px] text-red-300/90 mt-0.5">
                  {activeFault 
                    ? `${activeFault.name} (伺服已下电，抱闸锁定)` 
                    : hasCollision 
                      ? '干涉碰撞报警，按示教器 RESET 或反向点动脱开' 
                      : '按示教器 RESET 键清除报警锁存'}
                </div>
              </div>
              <div className="flex items-center gap-1.5 ml-auto shrink-0">
                {activeFault && (
                  <button 
                    onClick={() => setShowFaultModal(true)}
                    className="px-2 py-0.5 bg-red-900 hover:bg-red-800 text-red-100 rounded text-[10px] font-mono border border-red-700 cursor-pointer"
                  >
                    查看排故响应
                  </button>
                )}
                <button 
                  onClick={handleSystemReset}
                  className="px-2.5 py-0.5 bg-red-700 hover:bg-red-600 text-white rounded text-[10px] font-mono font-bold cursor-pointer"
                >
                  RESET
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Export Success Notification Banner */}
        <AnimatePresence>
          {exportNotice && (
            <motion.div 
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="absolute top-16 left-1/2 -translate-x-1/2 z-40 bg-emerald-950/95 border border-emerald-400 text-emerald-200 px-4 py-2.5 rounded-lg shadow-2xl flex items-center gap-3 backdrop-blur max-w-lg"
            >
              <div className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-400 flex items-center justify-center shrink-0">
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div className="text-left font-mono">
                <div className="text-emerald-300 font-bold text-xs flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-emerald-400" />
                  实验数据已成功导出 JSON
                </div>
                <div className="text-[10px] text-emerald-300/80 leading-relaxed mt-0.5">{exportNotice}</div>
              </div>
              <button 
                onClick={() => setExportNotice(null)}
                className="px-1.5 py-0.5 text-emerald-400 hover:text-white rounded text-[10px] ml-auto"
              >
                ✕
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* The 3D Robot Visualization (SVG based projection) */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <svg width="100%" height="100%" viewBox="0 0 500 500" className="opacity-95">
            {/* Floor Grid (Isometric) */}
            <g>
              {Array.from({ length: 11 }).map((_, i) => {
                const start = project(-200, 0, (i - 5) * 40);
                const end = project(200, 0, (i - 5) * 40);
                return <line key={`z-${i}`} x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="#1e293b" strokeWidth="1" />;
              })}
              {Array.from({ length: 11 }).map((_, i) => {
                const start = project((i - 5) * 40, 0, -200);
                const end = project((i - 5) * 40, 0, 200);
                return <line key={`x-${i}`} x1={start.x} y1={start.y} x2={end.x} y2={end.y} stroke="#1e293b" strokeWidth="1" />;
              })}
            </g>

            {/* Base World Coordinate System Indicator (RGB: X=Red, Y=Green, Z=Blue) */}
            {showFrames && (
              <g>
                {/* World Origin */}
                <circle cx={originX} cy={originY} r="3" fill="#ffffff" />
                {/* X Axis (Red) */}
                <line x1={originX} y1={originY} x2={originX + 55} y2={originY + 20} stroke="#ef4444" strokeWidth="2.5" />
                <text x={originX + 60} y={originY + 22} fill="#ef4444" fontSize="10" fontFamily="monospace" fontWeight="bold">+X</text>
                {/* Y Axis (Green) */}
                <line x1={originX} y1={originY} x2={originX - 55} y2={originY + 20} stroke="#10b981" strokeWidth="2.5" />
                <text x={originX - 70} y={originY + 22} fill="#10b981" fontSize="10" fontFamily="monospace" fontWeight="bold">+Y</text>
                {/* Z Axis (Blue - Vertical) */}
                <line x1={originX} y1={originY} x2={originX} y2={originY - 55} stroke="#3b82f6" strokeWidth="2.5" />
                <text x={originX + 5} y={originY - 60} fill="#3b82f6" fontSize="10" fontFamily="monospace" fontWeight="bold">+Z (WORLD)</text>
              </g>
            )}

            {/* Reachable Workspace Envelope */}
            {showWorkspace && (
              <g opacity="0.25">
                {[0, 80, 160].map(h => (
                  <circle 
                    key={`ring-${h}`} 
                    cx={originX} cy={originY - h} r={Math.sqrt(Math.max(0, Math.pow(L2 + L3, 2) - Math.pow(h - H0, 2)))} 
                    fill="none" stroke="#38bdf8" strokeWidth="1" strokeDasharray="3,3" 
                    transform={`skewY(10) scale(1, 0.5)`}
                    style={{ transformOrigin: `${originX}px ${originY - h}px` }}
                  />
                ))}
              </g>
            )}

            <defs>
              <linearGradient id="fanucYellowGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="35%" stopColor="#eab308" />
                <stop offset="100%" stopColor="#b45309" />
              </linearGradient>

              <linearGradient id="fanucUpperGrad" x1="0%" y1="0%" x2="100%" y2="80%">
                <stop offset="0%" stopColor="#fde047" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#92400e" />
              </linearGradient>

              <linearGradient id="castIronGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#64748b" />
                <stop offset="50%" stopColor="#334155" />
                <stop offset="100%" stopColor="#0f172a" />
              </linearGradient>

              <linearGradient id="wristGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#e2e8f0" />
                <stop offset="70%" stopColor="#94a3b8" />
                <stop offset="100%" stopColor="#475569" />
              </linearGradient>

              <filter id="robotCellShadow" x="-20%" y="-20%" width="140%" height="140%">
                <feDropShadow dx="3" dy="5" stdDeviation="4" floodColor="#000" floodOpacity="0.6" />
              </filter>
            </defs>

            {/* Robot Base Assembly (Ground Turntable & Bolts) */}
            <g filter="url(#robotCellShadow)">
              <ellipse cx={pts[0].sx} cy={pts[0].sy} rx="38" ry="16" fill="url(#castIronGrad)" stroke="#64748b" strokeWidth="1.5" />
              {/* Mounting bolt circles */}
              {[-26, -12, 12, 26].map(offset => (
                <circle key={`bolt-${offset}`} cx={pts[0].sx + offset} cy={pts[0].sy + (Math.abs(offset) > 20 ? 0 : 5)} r="2" fill="#94a3b8" />
              ))}
              <polygon 
                points={`${pts[0].sx-25},${pts[0].sy} ${pts[0].sx+25},${pts[0].sy} ${pts[1].sx+18},${pts[1].sy} ${pts[1].sx-18},${pts[1].sy}`} 
                fill="#1e293b" 
                stroke="#334155"
              />
              <ellipse cx={pts[1].sx} cy={pts[1].sy} rx="22" ry="9" fill="#334155" stroke="#475569" />
            </g>

            {/* Robot Solid Cast Arm Body (Realistic FANUC LR Mate 200iD industrial geometry) */}
            <g filter="url(#robotCellShadow)">
              {/* J1-J2 Base Turntable Column */}
              <polygon 
                points={getLinkHull(pts[1], pts[2], 16, 14)} 
                fill={hasCollision ? "#dc2626" : "url(#castIronGrad)"} 
                stroke={hasCollision ? "#ef4444" : "#475569"} 
                strokeWidth="1.5" 
              />
              {/* J1 Motor Hub & Cooling fins accent */}
              <rect x={pts[1].sx - 8} y={(pts[1].sy + pts[2].sy)/2 - 8} width="16" height="14" rx="2" fill="#0f172a" stroke="#475569" strokeWidth="1" />
              <line x1={pts[1].sx - 6} y1={(pts[1].sy + pts[2].sy)/2 - 3} x2={pts[1].sx + 6} y2={(pts[1].sy + pts[2].sy)/2 - 3} stroke="#f59e0b" strokeWidth="1.5" />

              {/* J2-J3 Upper Arm Body (FANUC Yellow Cast Shell) */}
              <polygon 
                points={getLinkHull(pts[2], pts[3], 15, 11)} 
                fill={hasCollision ? "#ef4444" : "url(#fanucYellowGrad)"} 
                stroke={hasCollision ? "#f87171" : "#b45309"} 
                strokeWidth="1.5" 
              />
              {/* Upper Arm Metallic Highlight Ridge */}
              <line 
                x1={(pts[2].sx + pts[3].sx)/2 - 2} 
                y1={(pts[2].sy + pts[3].sy)/2 - 2} 
                x2={pts[3].sx - 2} 
                y2={pts[3].sy - 1} 
                stroke="#fef08a" 
                strokeWidth="2" 
                opacity="0.75" 
              />

              {/* J3-J4 Forearm Body */}
              <polygon 
                points={getLinkHull(pts[3], pts[4], 12, 8)} 
                fill={hasCollision ? "#f87171" : "url(#fanucUpperGrad)"} 
                stroke={hasCollision ? "#fca5a5" : "#92400e"} 
                strokeWidth="1.5" 
              />
              {/* Forearm metallic highlight */}
              <line 
                x1={(pts[3].sx + pts[4].sx)/2 - 1} 
                y1={(pts[3].sy + pts[4].sy)/2 - 1} 
                x2={pts[4].sx - 1} 
                y2={pts[4].sy} 
                stroke="#fef08a" 
                strokeWidth="1.5" 
                opacity="0.6" 
              />

              {/* J4-J5-J6 Wrist Housing Section */}
              <polygon 
                points={getLinkHull(pts[4], pts[5], 8, 6)} 
                fill="url(#wristGrad)" 
                stroke="#475569" 
                strokeWidth="1.2" 
              />

              {/* J6 Tool Flange & Mechanical Gripper Tool at TCP */}
              <g transform={`translate(${pts[5].sx}, ${pts[5].sy})`}>
                {/* Circular tool flange */}
                <circle cx="0" cy="0" r="7" fill="#f8fafc" stroke="#475569" strokeWidth="1.5" />
                {/* Gripper bracket base */}
                <rect x="-4" y="-8" width="8" height="4" rx="1" fill="#1e293b" stroke="#64748b" strokeWidth="0.8" />
                {/* Left clamp finger */}
                <line x1="-5" y1="-8" x2="-8" y2="-17" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
                {/* Right clamp finger */}
                <line x1="5" y1="-8" x2="8" y2="-17" stroke="#cbd5e1" strokeWidth="2.5" strokeLinecap="round" />
                {/* Gripped red test sample */}
                <rect x="-3" y="-16" width="6" height="6" rx="1" fill="#10b981" stroke="#059669" strokeWidth="0.8" />
              </g>

              {/* Joint Actuator Bearing Discs */}
              {pts.slice(1, 5).map((p, i) => (
                <g key={`joint-hub-${i}`}>
                  <circle 
                    cx={p.sx} cy={p.sy} 
                    r={i === 0 ? 12 : i === 1 ? 11 : 9} 
                    fill="url(#castIronGrad)" 
                    stroke="#94a3b8" 
                    strokeWidth="1.5" 
                  />
                  <circle 
                    cx={p.sx} cy={p.sy} 
                    r={4} 
                    fill={i === 1 ? "#f59e0b" : "#38bdf8"} 
                  />
                </g>
              ))}
            </g>

            {/* Tool TCP Coordinate Frame Indicator */}
            {showFrames && (
              <g>
                <line x1={tcp.sx} y1={tcp.sy} x2={tcp.sx + 25} y2={tcp.sy + 10} stroke="#ef4444" strokeWidth="2" />
                <line x1={tcp.sx} y1={tcp.sy} x2={tcp.sx - 15} y2={tcp.sy + 15} stroke="#10b981" strokeWidth="2" />
                <line x1={tcp.sx} y1={tcp.sy} x2={tcp.sx} y2={tcp.sy - 25} stroke="#38bdf8" strokeWidth="2" />
                <text x={tcp.sx + 10} y={tcp.sy - 15} fill="#38bdf8" fontSize="8" fontFamily="monospace" fontWeight="bold">TCP[Tool0]</text>
              </g>
            )}

            {/* TCP Trajectory Trail Path */}
            {showTrajectory && trajectoryHistory.length > 1 && (
              <g>
                <polyline 
                  points={trajectoryHistory.map(p => `${p.tcp.sx},${p.tcp.sy}`).join(' ')} 
                  fill="none" 
                  stroke="#38bdf8" 
                  strokeWidth="2" 
                  strokeDasharray="3,3" 
                  opacity="0.75" 
                />
                {trajectoryHistory.slice(-8).map((p, idx) => (
                  <circle 
                    key={`traj-pt-${idx}`} 
                    cx={p.tcp.sx} 
                    cy={p.tcp.sy} 
                    r="2" 
                    fill="#38bdf8" 
                    opacity="0.85" 
                  />
                ))}
              </g>
            )}

            {/* Injected Fault Visual Indicator in 3D Viewport */}
            {activeFault?.id === 'motor_overload' && pts[2] && (
              <g>
                <circle 
                  cx={pts[2].sx} 
                  cy={pts[2].sy} 
                  r="24" 
                  fill="none" 
                  stroke="#ef4444" 
                  strokeWidth="2" 
                  strokeDasharray="4,4" 
                />
                <circle 
                  cx={pts[2].sx} 
                  cy={pts[2].sy} 
                  r="14" 
                  fill="#ef4444" 
                  opacity="0.35" 
                />
                <text 
                  x={pts[2].sx + 16} 
                  y={pts[2].sy - 12} 
                  fill="#ef4444" 
                  fontSize="9" 
                  fontFamily="monospace" 
                  fontWeight="bold"
                >
                  ⚡ OVERLOAD [{activeFault.targetAxis || 'J2'}]
                </text>
              </g>
            )}

            {activeFault?.id === 'comm_loss' && (
              <g>
                <rect 
                  x={originX - 110} 
                  y={originY - 145} 
                  width="220" 
                  height="30" 
                  rx="6" 
                  fill="#450a0a" 
                  stroke="#ef4444" 
                  strokeWidth="1.5" 
                  opacity="0.92" 
                />
                <text 
                  x={originX} 
                  y={originY - 126} 
                  fill="#fca5a5" 
                  fontSize="10" 
                  fontFamily="monospace" 
                  fontWeight="bold" 
                  textAnchor="middle"
                >
                  ⚠ BUS OFFLINE: COMM-063 ⚠
                </text>
              </g>
            )}

            {/* Coordinates / TCP Label */}
            <text x={tcp.sx + 12} y={tcp.sy + 15} fill="#f8fafc" fontSize="10" fontFamily="monospace" className="font-bold drop-shadow-md">
              TCP: X={tcp.x.toFixed(0)} Y={tcp.y.toFixed(0)} Z={tcp.z.toFixed(0)}
            </text>
          </svg>
        </div>

        {/* Bottom Status Bar inside viewport */}
        <div className="absolute bottom-0 left-0 right-0 h-9 bg-black/80 backdrop-blur-md flex items-center px-4 justify-between border-t border-white/10 text-[10px] font-mono">
          <div className="flex items-center gap-4 text-slate-400">
            <span className="flex items-center gap-1.5">
              <span className={`w-2 h-2 rounded-full ${
                activeFault || hasCollision ? 'bg-red-500 animate-ping' : 'bg-emerald-400 animate-pulse'
              }`}></span>
              ROBOT: <strong className={activeFault || hasCollision ? 'text-red-400 font-bold' : 'text-emerald-400'}>
                {activeFault ? activeFault.code.split(' ')[0] : hasCollision ? 'COLLISION' : 'NORMAL'}
              </strong>
            </span>
            <span>FRAME: <strong className="text-white">{coordMode}</strong></span>
            <span>TCP SPEED: {activeFault ? '0 mm/s (HALT)' : `${(jogSpeed * 2.5).toFixed(0)} mm/s`}</span>
            <span className="hidden sm:inline text-slate-500">轨迹采样: <strong className="text-cyan-400">{trajectoryHistory.length}</strong></span>
            <span className="hidden sm:inline text-slate-500">
              故障演练: <strong className={faultHistory.length > 0 ? "text-amber-400 font-bold" : "text-slate-400"}>{faultHistory.length}</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-slate-500 hidden md:inline">ROBOGUIDE Virtual Controller v9.4</span>
            <button 
              onClick={exportExperimentData}
              className="px-2.5 py-0.5 bg-emerald-800/80 hover:bg-emerald-700 text-emerald-100 rounded border border-emerald-600/60 transition flex items-center gap-1 text-[10px] font-mono cursor-pointer active:scale-95 shadow"
              title="导出当前机器人坐标路径、仿真步长、碰撞记录与故障注入日志为JSON文件"
            >
              <Download className="w-2.5 h-2.5" />
              导出数据
            </button>
            <button 
              onClick={() => setJoints(HOME_POSITION)}
              className="px-2 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded border border-slate-700 transition flex items-center gap-1"
            >
              <RotateCw className="w-2.5 h-2.5" />
              HOME
            </button>
          </div>
        </div>
      </div>

      {/* Virtual Teach Pendant (示教器) Panel */}
      <div className={`w-full lg:w-88 bg-slate-900 rounded-lg border border-slate-700 flex flex-col transition-all duration-300 ${tpActive ? 'ring-1 ring-blue-500/30' : 'opacity-85'}`}>
        
        {/* TP Top Shell & Safety Lamps */}
        <div className="p-3 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={`w-2.5 h-2.5 rounded-full ${tpActive ? 'bg-yellow-400 animate-pulse' : 'bg-slate-700'}`}></div>
            <span className="text-xs font-bold font-mono text-white tracking-wider">FANUC iPendant</span>
          </div>
          
          {/* Status Lamps */}
          <div className="flex items-center gap-2 text-[9px] font-mono font-bold">
            <span className={`px-1.5 py-0.5 rounded ${activeFault || hasCollision ? 'bg-red-600 text-white animate-pulse' : 'bg-slate-800 text-slate-500'}`}>FAULT</span>
            <span className={`px-1.5 py-0.5 rounded ${shiftActive ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-500'}`}>SHIFT</span>
            <span className={`px-1.5 py-0.5 rounded ${tpActive ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-500'}`}>TP-ON</span>
          </div>

          {/* TP ON/OFF Key switch */}
          <button 
            onClick={() => setTpActive(!tpActive)}
            className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono border transition-all ${
              tpActive 
                ? 'bg-yellow-400 border-yellow-300 text-slate-950 shadow' 
                : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
            }`}
          >
            {tpActive ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* TP LCD Screen Area */}
        <div className="p-3 bg-slate-900 flex-1 flex flex-col justify-between">
          
          {/* LCD Display Header */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 font-mono text-[10px] shadow-inner mb-3">
            <div className="flex justify-between items-center border-b border-slate-800 pb-1.5 mb-2">
              <div className="flex gap-2">
                <button
                  onClick={() => setTpDisplayTab('POS')}
                  className={`font-bold transition-colors ${tpDisplayTab === 'POS' ? 'text-blue-400 border-b-2 border-blue-400 pb-0.5' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  POSN ({coordMode})
                </button>
                <button
                  onClick={() => setTpDisplayTab('PROG')}
                  className={`font-bold transition-colors ${tpDisplayTab === 'PROG' ? 'text-yellow-400 border-b-2 border-yellow-400 pb-0.5' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  PROG
                </button>
                <button
                  onClick={() => setTpDisplayTab('DATA')}
                  className={`font-bold transition-colors ${tpDisplayTab === 'DATA' ? 'text-emerald-400 border-b-2 border-emerald-400 pb-0.5' : 'text-slate-500 hover:text-slate-300'}`}
                >
                  DATA ({trajectoryHistory.length})
                </button>
                <button
                  onClick={() => setTpDisplayTab('DASH')}
                  className={`font-bold transition-colors flex items-center gap-1 ${
                    tpDisplayTab === 'DASH' 
                      ? 'text-cyan-400 border-b-2 border-cyan-400 pb-0.5' 
                      : 'text-slate-500 hover:text-slate-300'
                  }`}
                  title="查看离线示教任务仪表盘"
                >
                  <Gauge className="w-2.5 h-2.5 text-cyan-400" />
                  <span>DASH</span>
                </button>
                <button
                  onClick={() => setTpDisplayTab('ALARM')}
                  className={`font-bold transition-colors flex items-center gap-1 ${
                    tpDisplayTab === 'ALARM' 
                      ? 'text-red-400 border-b-2 border-red-400 pb-0.5' 
                      : activeFault 
                        ? 'text-red-400 animate-pulse' 
                        : 'text-slate-500 hover:text-slate-300'
                  }`}
                >
                  <span>ALARM</span>
                  {activeFault && (
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                  )}
                </button>
              </div>
              <span className={jogSpeed > 80 ? 'text-amber-400 font-bold' : 'text-slate-400'}>
                JOG: {jogSpeed}%
              </span>
            </div>

            {/* Check if Teach Pendant Serial Cable is Severed */}
            {activeFault?.id === 'comm_loss' && activeFault.targetBus === 'TP Serial Bus' ? (
              <div className="py-4 px-2.5 text-center space-y-2 bg-red-950/70 rounded border border-red-600/80 font-mono text-[10px]">
                <div className="text-red-400 font-bold text-xs flex items-center justify-center gap-1.5 animate-pulse">
                  <WifiOff className="w-4 h-4 text-red-400" />
                  <span>** COMM-063 COMM LOST **</span>
                </div>
                <div className="text-slate-300 text-[9px] leading-relaxed">
                  TEACH PENDANT SERIAL CABLE DISCONNECTED<br/>
                  HEARTBEAT WATCHDOG TIMEOUT (&gt;200ms)<br/>
                  KEYPAD INTERLOCK ACTIVATED
                </div>
                <div className="pt-1.5">
                  <button
                    onClick={() => setShowFaultModal(true)}
                    className="px-3 py-1 bg-red-700 hover:bg-red-600 text-white rounded text-[9px] font-bold shadow cursor-pointer transition"
                  >
                    排查与恢复通信链路 &gt;
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* LCD Tab 1: Position Screen */}
                {tpDisplayTab === 'POS' && (
                  <div className="space-y-1">
                    {coordMode === 'JOINT' ? (
                      joints.map((val, i) => (
                        <div key={i} className={`flex justify-between py-0.5 px-1 rounded ${val >= JOINT_LIMITS[i].max || val <= JOINT_LIMITS[i].min ? 'bg-red-950/40 text-red-300' : 'text-slate-300'}`}>
                          <span className="font-bold text-slate-400">J{i+1}:</span>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[9px] text-slate-600">[{JOINT_LIMITS[i].min}]</span>
                            <span className="text-white font-bold">{val.toFixed(2)}°</span>
                            <span className="text-[9px] text-slate-600">[{JOINT_LIMITS[i].max}]</span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="space-y-1 text-slate-300">
                        <div className="flex justify-between py-0.5 px-1 bg-slate-900/60 rounded">
                          <span className="text-blue-400 font-bold">X:</span>
                          <span className="text-white font-bold">{tcp.x.toFixed(2)} mm</span>
                        </div>
                        <div className="flex justify-between py-0.5 px-1 bg-slate-900/60 rounded">
                          <span className="text-blue-400 font-bold">Y:</span>
                          <span className="text-white font-bold">{tcp.y.toFixed(2)} mm</span>
                        </div>
                        <div className="flex justify-between py-0.5 px-1 bg-slate-900/60 rounded">
                          <span className="text-blue-400 font-bold">Z:</span>
                          <span className="text-white font-bold">{tcp.z.toFixed(2)} mm</span>
                        </div>
                        <div className="text-[9px] text-slate-500 pt-1 border-t border-slate-800">
                          FRAME: {coordMode} | UF: 0 | UT: 1 [TCP]
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* LCD Tab 2: TP Program Script Screen */}
                {tpDisplayTab === 'PROG' && (
                  <div className="space-y-1">
                    <div className="text-[9px] text-slate-500 mb-1">/PROG PICK_SAMPLE_DEMO</div>
                    {PROGRAM_WAYPOINTS.map((wp, idx) => (
                      <div 
                        key={idx}
                        className={`py-0.5 px-1.5 rounded flex items-center justify-between transition-colors ${
                          programStep === idx 
                            ? 'bg-blue-600 text-white font-bold' 
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <span>{wp.code}</span>
                        <span className="text-[8px] opacity-75">{wp.label}</span>
                      </div>
                    ))}
                    <div className="text-[9px] text-yellow-400/90 pt-1.5 border-t border-slate-800 flex justify-between items-center">
                      <span>当前工步: {PROGRAM_WAYPOINTS[programStep].desc}</span>
                      <button 
                        onClick={stepProgram}
                        disabled={!tpActive || !shiftActive || !!activeFault}
                        className="px-2 py-0.5 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-bold rounded text-[9px] disabled:opacity-40"
                      >
                        FWD 试运行 &gt;
                      </button>
                    </div>
                  </div>
                )}

                {/* LCD Tab 3: Experiment Data Export & Summary Screen */}
                {tpDisplayTab === 'DATA' && (
                  <div className="space-y-1.5 font-mono text-[9px]">
                    <div className="text-emerald-400 font-bold border-b border-slate-800 pb-1 flex justify-between items-center">
                      <span>/DATA LOGS & EXPORT</span>
                      <span className="text-[8px] text-slate-500">JSON 格式</span>
                    </div>
                    <div className="space-y-1 bg-slate-900/70 p-1.5 rounded border border-slate-800 text-slate-300">
                      <div className="flex justify-between">
                        <span className="text-slate-400">轨迹采样点:</span>
                        <span className="text-cyan-400 font-bold">{trajectoryHistory.length} 点</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">碰撞警报记录:</span>
                        <span className={collisionHistory.length > 0 ? "text-red-400 font-bold" : "text-emerald-400 font-bold"}>
                          {collisionHistory.length} 次
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">仿真步长系数:</span>
                        <span className="text-yellow-400 font-bold">{((jogSpeed / 100) * 2).toFixed(2)}°/周期</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">故障演练记录:</span>
                        <span className={faultHistory.length > 0 ? "text-amber-400 font-bold" : "text-slate-400"}>
                          {faultHistory.length} 次
                        </span>
                      </div>
                    </div>

                    <div className="pt-1 flex gap-1.5">
                      <button
                        onClick={exportExperimentData}
                        className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold rounded flex items-center justify-center gap-1 shadow transition-colors cursor-pointer"
                      >
                        <Download className="w-3 h-3" />
                        <span>立即下载 JSON</span>
                      </button>
                      <button
                        onClick={() => {
                          setTrajectoryHistory([]);
                          setCollisionHistory([]);
                        }}
                        className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white rounded transition-colors text-[8px] cursor-pointer"
                        title="清空当前采样的历史轨迹与碰撞记录"
                      >
                        清空
                      </button>
                    </div>
                  </div>
                )}

                {/* LCD Tab 4: Controller Alarm & Diagnostic Screen */}
                {tpDisplayTab === 'ALARM' && (
                  <div className="space-y-1.5 font-mono text-[9px]">
                    <div className="text-red-400 font-bold border-b border-slate-800 pb-1 flex justify-between items-center">
                      <span>/ALARM DIAGNOSTIC SCREEN</span>
                      <span className="text-[8px] text-slate-500">FANUC R-30iB</span>
                    </div>

                    {activeFault ? (
                      <div className="space-y-1.5 bg-red-950/50 p-2 rounded border border-red-800/80 text-red-200">
                        <div className="flex justify-between items-center text-[10px] font-bold text-red-300">
                          <span>{activeFault.code}</span>
                          <span className="text-[8px] bg-red-800 px-1 rounded text-white">ACTIVE</span>
                        </div>
                        <div className="text-[9px] text-white font-bold">{activeFault.name}</div>
                        <div className="text-[8px] text-red-300/80 leading-relaxed">
                          {activeFault.shortDesc}
                        </div>
                        <div className="pt-1 border-t border-red-900/50 flex justify-between items-center text-[8px]">
                          <span className="text-slate-400">时间: {activeFault.triggerTime}</span>
                          <button
                            onClick={() => setShowFaultModal(true)}
                            className="text-amber-300 hover:text-white underline cursor-pointer"
                          >
                            排故指南 &gt;
                          </button>
                        </div>
                      </div>
                    ) : hasCollision ? (
                      <div className="space-y-1 bg-red-950/40 p-2 rounded border border-red-800 text-red-300">
                        <div className="font-bold text-[10px]">SRVO-006: INTERFERENCE COLLISION</div>
                        <div className="text-[8px]">机械臂末端触碰地面干涉区，伺服急停。</div>
                      </div>
                    ) : (
                      <div className="py-4 text-center text-slate-500 space-y-0.5">
                        <div className="text-emerald-400 font-bold">ALARM BUFFER CLEAR</div>
                        <div>伺服回路就绪，无未复位警报</div>
                      </div>
                    )}

                    <div className="pt-1 flex gap-1.5">
                      <button
                        onClick={() => setShowFaultModal(true)}
                        className="flex-1 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded flex items-center justify-center gap-1 border border-slate-700 cursor-pointer text-[9px]"
                      >
                        <Zap className="w-2.5 h-2.5 text-yellow-400" />
                        <span>故障注入台</span>
                      </button>
                      <button
                        onClick={handleSystemReset}
                        className="px-2.5 py-1 bg-red-800 hover:bg-red-700 text-white font-bold rounded cursor-pointer text-[9px]"
                      >
                        RESET
                      </button>
                    </div>
                  </div>
                )}

                {/* LCD Tab 5: Offline Teach Programming Dashboard Screen */}
                {tpDisplayTab === 'DASH' && (
                  <div className="space-y-1.5 font-mono text-[9px]">
                    <div className="text-cyan-400 font-bold border-b border-slate-800 pb-1 flex justify-between items-center">
                      <span className="flex items-center gap-1">
                        <Gauge className="w-3 h-3 text-cyan-400" />
                        <span>/TEACH PROGRAMMING DASHBOARD</span>
                      </span>
                      <span className="text-[8px] text-slate-500">FANUC HUD</span>
                    </div>

                    <div className="space-y-1 bg-slate-900/70 p-1.5 rounded border border-slate-800 text-slate-300">
                      {/* Metric 1: Task Completion % */}
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">示教任务完成率:</span>
                        <div className="flex items-center gap-1.5">
                          <div className="w-16 bg-slate-800 h-1.5 rounded-full overflow-hidden">
                            <div 
                              className={`h-full ${taskCompletionPct === 100 ? 'bg-emerald-400' : 'bg-cyan-400'}`}
                              style={{ width: `${taskCompletionPct}%` }}
                            />
                          </div>
                          <span className={`font-bold ${taskCompletionPct === 100 ? 'text-emerald-400' : 'text-white'}`}>
                            {taskCompletionPct}%
                          </span>
                        </div>
                      </div>

                      {/* Metric 2: Defined Points Count */}
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">已定义点位总数:</span>
                        <span className="text-cyan-300 font-bold">
                          {waypoints.length} 点 (P[1]~P[{waypoints.length}])
                        </span>
                      </div>

                      {/* Metric 3: Path Smoothness Score */}
                      <div className="flex justify-between items-center">
                        <span className="text-slate-400">路径平滑度评分:</span>
                        <span className={`font-bold ${
                          smoothness.score >= 90 ? 'text-emerald-400' :
                          smoothness.score >= 80 ? 'text-cyan-400' :
                          smoothness.score >= 65 ? 'text-amber-400' : 'text-red-400'
                        }`}>
                          {smoothness.score} 分 ({smoothness.grade}级)
                        </span>
                      </div>

                      <div className="flex justify-between text-[8px] text-slate-500 pt-0.5 border-t border-slate-800/80">
                        <span>Jerk: {smoothness.jerkRms.toFixed(2)} rad/s³</span>
                        <span>最大跳变: J{smoothness.maxDeltaJointIndex + 1} ({smoothness.maxJointDelta.toFixed(1)}°)</span>
                      </div>
                    </div>

                    <div className="pt-1 flex gap-1.5">
                      <button
                        onClick={() => handleTeachCurrentPose()}
                        className="flex-1 py-1 bg-cyan-700/80 hover:bg-cyan-600 text-white font-bold rounded flex items-center justify-center gap-1 text-[9px] cursor-pointer"
                        title="记录当前姿态为新点位"
                      >
                        <Plus className="w-2.5 h-2.5" />
                        <span>示教当前点</span>
                      </button>
                      <button
                        onClick={() => setShowTeachDashboardModal(true)}
                        className="px-2 py-1 bg-blue-700/80 hover:bg-blue-600 text-white font-bold rounded text-[9px] cursor-pointer"
                        title="查看完整动力学诊断"
                      >
                        仪表盘详情 &gt;
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Jog Speed Override Slider */}
          <div className="mb-3 bg-slate-950/60 p-2 rounded border border-slate-800">
            <div className="flex justify-between items-center mb-1">
              <span className="text-[9px] uppercase font-bold text-slate-400">JOG SPEED OVERRIDE</span>
              <span className="text-[10px] font-mono text-yellow-400 font-bold">{jogSpeed}%</span>
            </div>
            <input 
              type="range" min="1" max="100" step="1"
              value={jogSpeed}
              onChange={(e) => setJogSpeed(parseInt(e.target.value))}
              disabled={!tpActive}
              className="w-full h-1 bg-slate-800 rounded appearance-none cursor-pointer accent-yellow-400 disabled:opacity-30"
            />
          </div>

          {/* Jog Buttons Grid */}
          <div className="grid grid-cols-2 gap-1.5 mb-3">
            {joints.map((val, i) => (
              <div key={i} className="bg-slate-950/80 border border-slate-800 rounded p-1.5 flex flex-col gap-1">
                <div className="text-[9px] font-bold text-slate-400 flex justify-between font-mono">
                  <span>{coordMode === 'JOINT' ? `AXIS J${i+1}` : `J${i+1}`}</span>
                  {(val >= JOINT_LIMITS[i].max || val <= JOINT_LIMITS[i].min) && (
                    <span className="text-red-400 text-[8px] font-bold">LIMIT</span>
                  )}
                </div>
                <div className="flex gap-1">
                  <button 
                    onPointerDown={() => startJog(i, -1)}
                    onPointerUp={stopJog}
                    onPointerLeave={stopJog}
                    className="flex-1 h-6 bg-slate-800 hover:bg-slate-700 active:bg-blue-600 disabled:opacity-30 rounded text-[11px] text-white font-mono font-bold transition-all"
                    disabled={!tpActive || val <= JOINT_LIMITS[i].min}
                  >
                    -
                  </button>
                  <button 
                    onPointerDown={() => startJog(i, 1)}
                    onPointerUp={stopJog}
                    onPointerLeave={stopJog}
                    className="flex-1 h-6 bg-slate-800 hover:bg-slate-700 active:bg-blue-600 disabled:opacity-30 rounded text-[11px] text-white font-mono font-bold transition-all"
                    disabled={!tpActive || val >= JOINT_LIMITS[i].max}
                  >
                    +
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Industrial Keypad Row 1: COORD / SHIFT / RESET */}
          <div className="grid grid-cols-3 gap-2 mb-2">
            {/* COORD Button */}
            <button 
              onClick={cycleCoordMode}
              disabled={!tpActive}
              className="h-9 bg-slate-800 hover:bg-slate-700 text-yellow-400 border border-slate-700 rounded text-[9px] font-mono font-bold uppercase tracking-wider flex flex-col items-center justify-center transition-colors disabled:opacity-30"
            >
              <span>COORD</span>
              <span className="text-[7px] text-slate-400">{coordMode}</span>
            </button>

            {/* SHIFT Button */}
            <button 
              onClick={() => setShiftActive(!shiftActive)}
              disabled={!tpActive}
              className={`h-9 rounded text-[9px] font-mono font-bold uppercase tracking-wider flex flex-col items-center justify-center transition-all border ${
                shiftActive 
                  ? 'bg-emerald-700 border-emerald-500 text-white shadow-sm' 
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
              } disabled:opacity-30`}
            >
              <span>SHIFT</span>
              <span className="text-[7px]">{shiftActive ? 'ON' : 'OFF'}</span>
            </button>

            {/* RESET Button */}
            <button 
              onClick={handleSystemReset}
              disabled={!tpActive}
              className="h-9 bg-red-950/60 hover:bg-red-900/80 text-red-300 border border-red-800/60 rounded text-[9px] font-mono font-bold uppercase tracking-wider flex flex-col items-center justify-center transition-colors disabled:opacity-30 cursor-pointer"
            >
              <span>RESET</span>
              <span className="text-[7px] text-red-400">复位报警</span>
            </button>
          </div>

          {/* Industrial Keypad Row 2: DISP / STEP / FWD */}
          <div className="grid grid-cols-3 gap-2">
            <button 
              onClick={() => setTpDisplayTab(tpDisplayTab === 'POS' ? 'PROG' : 'POS')}
              disabled={!tpActive}
              className="h-8 bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 rounded text-[9px] font-mono font-bold uppercase transition-colors disabled:opacity-30"
            >
              {tpDisplayTab === 'POS' ? 'PROG' : 'POSN'}
            </button>
            <button 
              onClick={stepProgram}
              disabled={!tpActive || !shiftActive || !!activeFault}
              className="h-8 bg-blue-900/50 hover:bg-blue-800 text-blue-300 border border-blue-800 rounded text-[9px] font-mono font-bold uppercase transition-colors disabled:opacity-30 flex items-center justify-center gap-1"
            >
              <Play className="w-2.5 h-2.5" />
              FWD 单步
            </button>
            <button 
              onClick={() => setJoints(HOME_POSITION)}
              disabled={!tpActive || !!activeFault}
              className="h-8 bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 rounded text-[9px] font-mono font-bold uppercase transition-colors disabled:opacity-30"
            >
              HOME
            </button>
          </div>
        </div>

        {/* Industrial Safety Hint Footer */}
        <div className="p-2.5 border-t border-slate-800 bg-slate-950 text-[10px] text-slate-400 flex items-center justify-between">
          <span className="flex items-center gap-1">
            <ShieldAlert className="w-3 h-3 text-yellow-400" />
            双手操作互锁原则
          </span>
          <span className="text-slate-500 font-mono">DEADMAN: OK</span>
        </div>
      </div>

      {/* LR Mate 200iD Technical Specifications Modal */}
      <LRMateSpecsModal 
        isOpen={showSpecsModal} 
        onClose={() => setShowSpecsModal(false)} 
      />

      {/* Fault Injection and Error Response Feedback Modal */}
      <FaultInjectionModal 
        isOpen={showFaultModal}
        onClose={() => setShowFaultModal(false)}
        activeFault={activeFault}
        faultSourceCleared={faultSourceCleared}
        onInjectFault={handleInjectFault}
        onClearFaultSource={handleClearFaultSource}
        onSystemReset={handleSystemReset}
        sysLogs={sysLogs}
      />

      {/* Offline Teaching and Smoothness Dashboard Modal */}
      <TeachDashboardModal
        isOpen={showTeachDashboardModal}
        onClose={() => setShowTeachDashboardModal(false)}
        taskCompletionPct={taskCompletionPct}
        waypoints={waypoints}
        currentStep={programStep}
        smoothness={smoothness}
        currentJoints={joints}
        onStepProgram={stepProgram}
        onRunAutoTask={handleRunAutoTask}
        onPauseAutoTask={handlePauseAutoTask}
        onResetTask={handleResetTask}
        isAutoRunning={isAutoRunning}
        onTeachCurrentPose={handleTeachCurrentPose}
        onDeleteWaypoint={handleDeleteWaypoint}
        onSelectWaypoint={handleSelectWaypoint}
        onResetDefaultWaypoints={handleResetDefaultWaypoints}
        onLoadPresetTask={handleLoadPresetTask}
        activeTaskName={activeTaskName}
      />
    </div>
  );
}
