export const INSTRUCTOR_OPTIONS = ['施超', '熊诗琪'] as const;
export type InstructorName = (typeof INSTRUCTOR_OPTIONS)[number];

export function normalizeInstructor(value?: string): InstructorName {
  return value === '熊诗琪' ? '熊诗琪' : '施超';
}

export type RobotModelKey = 'LR_MATE_200ID' | 'R_0IB';

export interface RobotModelOption {
  key: RobotModelKey;
  code: string;
  shortLabel: string;
  fullName: string;
  defaultStation: string;
  reach: string;
  payload: string;
  repeatability: string;
  weight: string;
  controller: string;
  summary: string;
}

export const ROBOT_MODEL_OPTIONS: RobotModelOption[] = [
  {
    key: 'LR_MATE_200ID',
    code: 'LR Mate 200iD',
    shortLabel: 'LR Mate 200iD',
    fullName: 'FANUC LR Mate 200iD/4S (紧凑短臂教学型)',
    defaultStation: 'LR Mate 200iD 实训工位',
    reach: '550 mm',
    payload: '4 kg',
    repeatability: '±0.013 mm',
    weight: '20 kg',
    controller: 'R-30iB Mate / Plus',
    summary: '高精度紧凑型六轴多关节工业机器人，IP67 全机身防护，适用于精密装配、视觉抓取、空间轨迹规划与奇异位形教学实验。'
  },
  {
    key: 'R_0IB',
    code: 'R-0iB',
    shortLabel: 'R-0iB',
    fullName: 'FANUC R-0iB (ARC Mate 0iB 长臂教学型)',
    defaultStation: 'R-0iB 实训工位',
    reach: '1437 mm',
    payload: '3 kg',
    repeatability: '±0.08 mm',
    weight: '99 kg',
    controller: 'R-30iB / R-30iB Mate',
    summary: '轻量化长臂展六轴工业机器人（1437mm 水平可达半径），中空走线结构设计，专为精密弧焊、大工作包络路径规划与多工位协同实训打造。'
  }
];

export function normalizeRobotModel(value?: string): RobotModelKey {
  if (value === 'R_0IB' || (value && value.toUpperCase().includes('R-0IB'))) {
    return 'R_0IB';
  }
  return 'LR_MATE_200ID';
}

export function getRobotModelOption(key?: string): RobotModelOption {
  const normalized = normalizeRobotModel(key);
  return ROBOT_MODEL_OPTIONS.find(m => m.key === normalized) || ROBOT_MODEL_OPTIONS[0];
}

export interface StudentProfile {
  studentId: string;
  studentName: string;
  className?: string;
  stationId?: string;
  robotModel?: RobotModelKey;
  instructor?: InstructorName;
  loginTime?: string;
  isLoggedIn: boolean;
}

export const STUDENT_STORAGE_KEY = 'fanuc_robot_student_profile';

export const DEFAULT_STUDENT: StudentProfile = {
  studentId: '2024080101',
  studentName: '张明',
  className: '智能制造与机器人工程2024级01班',
  stationId: 'LR Mate 200iD 实训工位',
  robotModel: 'LR_MATE_200ID',
  instructor: '施超',
  loginTime: new Date().toLocaleString('zh-CN'),
  isLoggedIn: true,
};

export function getStoredStudent(): StudentProfile {
  try {
    const raw = localStorage.getItem(STUDENT_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.studentId && parsed.studentName) {
        const modelKey = normalizeRobotModel(parsed.robotModel || parsed.stationId);
        const modelMeta = getRobotModelOption(modelKey);
        return {
          ...parsed,
          robotModel: modelKey,
          stationId: parsed.stationId || modelMeta.defaultStation,
          instructor: normalizeInstructor(parsed.instructor),
        };
      }
    }
  } catch (e) {
    console.error('Failed to parse stored student profile:', e);
  }
  return DEFAULT_STUDENT;
}

export function saveStoredStudent(profile: StudentProfile): void {
  try {
    localStorage.setItem(STUDENT_STORAGE_KEY, JSON.stringify(profile));
  } catch (e) {
    console.error('Failed to save student profile:', e);
  }
}

export function clearStoredStudent(): void {
  try {
    localStorage.removeItem(STUDENT_STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear student profile:', e);
  }
}
