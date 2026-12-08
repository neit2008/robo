import { StudentProfile } from './student';

export interface SafetyQuestion {
  id: number;
  text: string;
  options: string[];
  correct: number;
  analysis: string;
}

export interface SafetyExamRecord {
  id: string;
  studentName: string;
  studentId: string;
  score: number;
  isPassed: boolean;
  totalQuestions: number;
  correctCount: number;
  date: string;
  timestamp: number;
  userAnswers: (number | null)[];
}

export interface TeachWaypointRecord {
  id: string;
  label: string;
  desc: string;
  joints: number[];
  tcp?: { x: number; y: number; z: number; w?: number; p?: number; r?: number };
  code: string;
  motionType: 'J' | 'L';
  speed: string;
  termination: 'FINE' | 'CNT50' | 'CNT100';
}

export interface TeachSimulationRecord {
  taskName: string;
  taskKey: string;
  waypoints: TeachWaypointRecord[];
  smoothnessScore: number;
  smoothnessGrade: string;
  smoothnessGradeText?: string;
  jerkRms?: number;
  maxJointDelta?: number;
  timestamp: number;
}

export interface KinematicsSimulationRecord {
  robotModel: string;
  presetName: string;
  jointAngles: { theta0: number; theta1: number; theta2: number };
  tcp: { x: number; y: number; z: number; roll?: number; pitch?: number; yaw?: number };
  dhParams: { theta: number; d: number; a: number; alpha: number }[];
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
  maxReach?: number;
  timestamp: number;
}

export const SAFETY_QUESTIONS: SafetyQuestion[] = [
  {
    id: 1,
    text: "工业机器人处于自动运行模式（AUTO）时，作业人员可以进入安全围栏吗？",
    options: ["A. 可以，只要机器人运动缓慢", "B. 不可以，严禁进入", "C. 仅限穿戴全套防护服时进入", "D. 机器人在远端作业时可以短时间进入"],
    correct: 1,
    analysis: "自动运行模式下，机器人以预设全速和高转矩运行，存在极高动态碰撞风险，任何人员严禁跨越安全门进入保护区。"
  },
  {
    id: 2,
    text: "示教器（Teach Pendant）及控制柜面板上的紧急停止（E-Stop）按钮通常是什么外形与颜色的？",
    options: ["A. 绿色圆柱形凸起按钮", "B. 蓝色方形平头按钮", "C. 红色蘑菇头状自锁按钮带黄色衬底", "D. 黄色三角形旋转旋钮"],
    correct: 2,
    analysis: "符合 ISO 13850 安全标准，急停按钮必须为自锁式红色蘑菇头，背景衬底为醒目黄色，便于紧急时盲拍拍下。"
  },
  {
    id: 3,
    text: "在对工业机器人本体、电机驱动器及控制柜内部进行带电检修或维护之前，应严格执行哪项安全制度？",
    options: ["A. 上锁/挂牌安全程序 (Lockout / Tagout, LOTO)", "B. 快速示教复位并断开网线", "C. 仅向轴承添加润滑脂", "D. 仅在地面放置反光警示锥桶"],
    correct: 0,
    analysis: "检修前必须切断总供电并释放气压残余，通过挂上个人专用安全锁与警示标牌 (LOTO)，防止意外误合闸通电导致伤亡。"
  },
  {
    id: 4,
    text: "工业机器人机械臂各关节完全伸展时所能到达的最大三维包络空间范围被称为？",
    options: ["A. 缓冲区", "B. 工作包络面与危险区域 (Operating Space / Hazard Zone)", "C. 教学演示自由区", "D. 静态负载保护区"],
    correct: 1,
    analysis: "工作包络线包含机械结构最大可达物理边界，安全防护围栏与光栅应设立在危险区之外并预留安全制动裕量。"
  },
  {
    id: 5,
    text: "在手动单步示教（T1 模式）下，机器人各轴及末端执行器 TCP 的移动线速度被强制限制在多少以内？",
    options: ["A. 不限速，取决于伺服电机额定功率", "B. ≤ 250 mm/s (安全低速)", "C. ≤ 1000 mm/s", "D. ≤ 50 mm/s"],
    correct: 1,
    analysis: "根据 GB 11291 / ISO 10218 国际机器人安全标准，手动示教 T1 模式下系统固件将末端 TCP 速度硬件强制限制在 250 mm/s 以内。"
  },
  {
    id: 6,
    text: "示教器背部的“三段式安全使能开关”(Deadman Switch)在下列哪种握持状态下才允许给伺服上电并驱动关节？",
    options: ["A. 完全松开状态", "B. 处于轻握的中间段位置 (Center Active Position)", "C. 受到惊吓全力压死至底层位置", "D. 任何状态只要按键就允许"],
    correct: 1,
    analysis: "三段式使能开关设计原理是防惊厥与防失去意识：只有处于中间轻按压状态才导通；完全松手或惊恐全力死握到底均会立即切断伺服动力。"
  },
  {
    id: 7,
    text: "在必须进入安全围栏内进行点位微调示教时，对于示教器 (Teach Pendant) 的使用规范是？",
    options: ["A. 放置在机架支架上避免晃动", "B. 交由围栏外其他观察同学代为拿取控制", "C. 进入人员必须亲自随身携带并随时握持使能开关", "D. 插在控制柜面板上进行远程遥控"],
    correct: 2,
    analysis: "生命安全必须由进入危险区的人员本人绝对掌握。进入人员随身携带示教器，确保随时可松开使能或拍下急停按键。"
  },
  {
    id: 8,
    text: "在操作示教过程中，一旦发现机械臂运动方向异常、即将与工装发生碰撞或有异响，首选第一响应措施是？",
    options: ["A. 快速在示教器上修改程序坐标值", "B. 立即松开使能开关或拍下急停按钮 (E-Stop)", "C. 弯腰检查各轴伺服驱动指示灯", "D. 迅速拔掉以太网通信网线"],
    correct: 1,
    analysis: "第一优先级永远是停止机械运动：松手即可利用重力弹簧断开使能，或拍下红色急停按键，先停机避险再排查故障原因。"
  },
  {
    id: 9,
    text: "关于工业机器人的零点标定（Mastering / Calibration），下列说法正确的是？",
    options: ["A. 只有轴电机损坏时才需要标定", "B. 零点丢失或编码器电池欠压更换后，必须重新进行机械刻度对齐与零位校准", "C. 机器人开机后会自动任意找寻零点无需人工校准", "D. 零点偏移不会影响轨迹精度"],
    correct: 1,
    analysis: "机械臂各轴绝对位置依赖多圈绝对值编码器与电池备份，电池失效或机械撞机后必须严格按照机械原点刻度对齐并进行零位脉冲标定。"
  },
  {
    id: 10,
    text: "实验室机器人工作单元安全门上的安全互锁开关（Safety Interlock Switch）的核心逻辑是？",
    options: ["A. 为示教器电池进行无线充电", "B. 只要工作站处于自动运行状态且安全门被打开，安全回路瞬间切断伺服动力停机", "C. 防止门被微风吹动产生震颤", "D. 仅用于统计进出人员的打卡次数"],
    correct: 1,
    analysis: "双通道安全互锁门开关直接接入安全 PLC 或主控柜硬件安全回路，门打开即硬件断电抱闸，无法软件绕过。"
  }
];

export const SAFETY_STORAGE_KEY = 'robot_lab_safety_exam_records';
export const TEACH_STORAGE_KEY = 'fanuc_robot_teach_record';
export const KINEMATICS_STORAGE_KEY = 'fanuc_robot_kinematics_record';

// Load student's safety exam record
export function getStudentSafetyRecord(studentId?: string): SafetyExamRecord | null {
  try {
    const raw = localStorage.getItem(SAFETY_STORAGE_KEY);
    if (raw) {
      const records = JSON.parse(raw);
      if (Array.isArray(records) && records.length > 0) {
        if (studentId) {
          const matched = records.find((r: SafetyExamRecord) => r.studentId === studentId);
          if (matched) return matched;
        }
        return records[0];
      }
    }
  } catch (e) {
    console.error('Failed to load safety exam record', e);
  }
  return null;
}

// Load teach simulation record
export function getTeachRecord(): TeachSimulationRecord | null {
  try {
    const raw = localStorage.getItem(TEACH_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Failed to load teach record', e);
  }
  return null;
}

// Save teach simulation record
export function saveTeachRecord(rec: TeachSimulationRecord): void {
  try {
    localStorage.setItem(TEACH_STORAGE_KEY, JSON.stringify(rec));
  } catch (e) {
    console.error('Failed to save teach record', e);
  }
}

// Load kinematics simulation record
export function getKinematicsRecord(): KinematicsSimulationRecord | null {
  try {
    const raw = localStorage.getItem(KINEMATICS_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {
    console.error('Failed to load kinematics record', e);
  }
  return null;
}

// Save kinematics simulation record
export function saveKinematicsRecord(rec: KinematicsSimulationRecord): void {
  try {
    localStorage.setItem(KINEMATICS_STORAGE_KEY, JSON.stringify(rec));
  } catch (e) {
    console.error('Failed to save kinematics record', e);
  }
}

export interface IdeologyStudyRecord {
  studentId: string;
  studentName: string;
  studiedCaseIds: string[];
  quizAnswers: Record<string, number>;
  reflectionText: string;
  selectedTheme?: string;
  updatedAt: string;
  timestamp: number;
}

export const IDEOLOGY_STORAGE_KEY = 'robot_lab_ideology_study_records';

export function getIdeologyRecord(studentId?: string): IdeologyStudyRecord | null {
  try {
    const raw = localStorage.getItem(IDEOLOGY_STORAGE_KEY);
    if (raw) {
      const records = JSON.parse(raw);
      if (Array.isArray(records) && records.length > 0) {
        if (studentId) {
          const matched = records.find((r: IdeologyStudyRecord) => r.studentId === studentId);
          if (matched) return matched;
        }
        return records[0];
      }
    }
  } catch (e) {
    console.error('Failed to load ideology study record', e);
  }
  return null;
}

export function saveIdeologyRecord(rec: IdeologyStudyRecord): void {
  try {
    const raw = localStorage.getItem(IDEOLOGY_STORAGE_KEY);
    let records: IdeologyStudyRecord[] = [];
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) records = parsed;
    }
    const idx = records.findIndex(r => r.studentId === rec.studentId);
    if (idx >= 0) {
      records[idx] = rec;
    } else {
      records.unshift(rec);
    }
    localStorage.setItem(IDEOLOGY_STORAGE_KEY, JSON.stringify(records));
  } catch (e) {
    console.error('Failed to save ideology study record', e);
  }
}

