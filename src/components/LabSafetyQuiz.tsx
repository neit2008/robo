import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle, 
  Award, 
  ChevronRight, 
  RefreshCcw, 
  Download, 
  History, 
  FileCheck, 
  User, 
  Calendar, 
  FileText,
  FileSpreadsheet,
  Printer,
  Trash2,
  Check,
  ExternalLink
} from 'lucide-react';
import { StudentProfile, getStoredStudent } from '../types/student';

interface Question {
  id: number;
  text: string;
  options: string[];
  correct: number;
  analysis: string;
}

interface ExamRecord {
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

const QUESTIONS: Question[] = [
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

const LOCAL_STORAGE_KEY = 'robot_lab_safety_exam_records';

export default function LabSafetyQuiz({ student }: { student?: StudentProfile } = {}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(number | null)[]>(new Array(QUESTIONS.length).fill(null));
  const [showResult, setShowResult] = useState(false);
  const [studentName, setStudentName] = useState(student?.studentName || getStoredStudent().studentName);
  const [studentId, setStudentId] = useState(student?.studentId || getStoredStudent().studentId);
  const [examHistory, setExamHistory] = useState<ExamRecord[]>([]);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [currentRecord, setCurrentRecord] = useState<ExamRecord | null>(null);
  const [csvDownloadInfo, setCsvDownloadInfo] = useState<{ url: string; filename: string } | null>(null);

  useEffect(() => {
    if (student) {
      if (student.studentName) setStudentName(student.studentName);
      if (student.studentId) setStudentId(student.studentId);
    }
  }, [student]);

  // Load history from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        setExamHistory(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load exam history', e);
    }
  }, []);

  // Generate downloadable CSV link whenever currentRecord updates
  useEffect(() => {
    if (currentRecord) {
      const csvContent = generateRecordCSV(currentRecord);
      const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const cleanDate = currentRecord.date.replace(/[\/\s:]/g, '-');
      const filename = `工业机器人安全考核成绩_${currentRecord.studentName}_${currentRecord.score}分_${cleanDate}.csv`;
      setCsvDownloadInfo({ url, filename });

      return () => {
        URL.revokeObjectURL(url);
      };
    } else {
      setCsvDownloadInfo(null);
    }
  }, [currentRecord]);

  const handleAnswerSelect = (optionIndex: number) => {
    const newAnswers = [...userAnswers];
    newAnswers[currentStep] = optionIndex;
    setUserAnswers(newAnswers);
  };

  const calculateScore = (answers = userAnswers) => {
    return answers.reduce((score, ans, idx) => {
      return ans === QUESTIONS[idx].correct ? score + 10 : score;
    }, 0);
  };

  const submitQuiz = () => {
    const finalScore = calculateScore();
    const isPassed = finalScore >= 80;
    const correctCount = userAnswers.filter((ans, idx) => ans === QUESTIONS[idx].correct).length;
    
    const record: ExamRecord = {
      id: `CERT-${Date.now().toString(36).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
      studentName: studentName.trim() || '学员',
      studentId: studentId.trim() || 'STU-2026',
      score: finalScore,
      isPassed,
      totalQuestions: QUESTIONS.length,
      correctCount,
      date: new Date().toLocaleString('zh-CN', { hour12: false }),
      timestamp: Date.now(),
      userAnswers: [...userAnswers]
    };

    setCurrentRecord(record);
    setShowResult(true);

    // Save to history
    try {
      const updatedHistory = [record, ...examHistory].slice(0, 20);
      setExamHistory(updatedHistory);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updatedHistory));
    } catch (e) {
      console.error('Failed to save record to localStorage', e);
    }
  };

  const nextStep = () => {
    if (currentStep < QUESTIONS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      submitQuiz();
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const restartQuiz = () => {
    setCurrentStep(0);
    setUserAnswers(new Array(QUESTIONS.length).fill(null));
    setShowResult(false);
    setCurrentRecord(null);
  };

  const clearAllHistory = () => {
    if (window.confirm('确认清空所有历史准入考核记录吗？')) {
      setExamHistory([]);
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
  };

  // Generate formatted CSV content for a single exam record
  // Explicitly includes: 考核时间 (Assessment Time), 得分 (Score), 合格状态 (Passing Status)
  const generateRecordCSV = (rec: ExamRecord): string => {
    const summaryRows: (string | number)[][] = [
      ['=== 工业机器人实验室安全生产准入考核成绩单 ===', ''],
      ['考核档案编号', rec.id],
      ['学员姓名', rec.studentName],
      ['学号/工号', rec.studentId],
      ['考核时间', rec.date],
      ['考核得分', rec.score],
      ['合格状态', rec.isPassed ? '合格 (通过准入认证)' : '未合格 (需重新考核)'],
      ['合格标准', '满分 100 分 · 80 分及格'],
      ['答题统计', `共 ${rec.totalQuestions} 题，答对 ${rec.correctCount} 题`],
      ['实训设备机型', 'FANUC LR Mate 200iD/4S (紧凑短臂型) / 六轴工业机器人'],
      ['指导教师', getStoredStudent().instructor],
      ['生成时间', new Date().toLocaleString('zh-CN', { hour12: false })],
      [],
      ['=== 试卷逐题作答及安全规范解析明细 ===', '', '', '', ''],
      ['题号', '试题内容', '考生所选答案', '系统标准答案', '判分结果', '安全规范要点解析']
    ];

    QUESTIONS.forEach((q, idx) => {
      const userAns = rec.userAnswers[idx];
      const userAnsText = userAns !== null ? q.options[userAns] : '未作答';
      const isCorrect = userAns === q.correct;
      summaryRows.push([
        `第 ${idx + 1} 题`,
        q.text,
        userAnsText,
        q.options[q.correct],
        isCorrect ? '正确 (+10分)' : '错误 (0分)',
        q.analysis
      ]);
    });

    return summaryRows
      .map(row => row.map(cell => `"${(cell ?? '').toString().replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
  };

  // Generate batch CSV for multiple history records
  const generateAllRecordsCSV = (records: ExamRecord[]): string => {
    const headers = ['档案编号', '学员姓名', '学号/工号', '考核时间', '考核得分', '合格状态', '答对题数', '总题数', '实训机型'];
    const dataRows = records.map(rec => [
      rec.id,
      rec.studentName,
      rec.studentId,
      rec.date,
      rec.score.toString(),
      rec.isPassed ? '合格' : '未合格',
      rec.correctCount.toString(),
      rec.totalQuestions.toString(),
      'FANUC LR Mate 200iD/4S (紧凑短臂型)'
    ]);
    return [headers, ...dataRows]
      .map(row => row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
  };

  // Download record as CSV directly
  const downloadRecordCSV = (rec: ExamRecord) => {
    const csvContent = generateRecordCSV(rec);
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const cleanDate = rec.date.replace(/[\/\s:]/g, '-');
    link.href = url;
    link.download = `工业机器人准入成绩单_${rec.studentName}_${rec.score}分_${cleanDate}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Download all history as CSV
  const downloadAllHistoryCSV = () => {
    if (examHistory.length === 0) return;
    const csvContent = generateAllRecordsCSV(examHistory);
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `机器人实验室准入历史考核总表_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Export as JSON file
  const exportRecordJSON = (rec: ExamRecord) => {
    const dataToExport = {
      certificateTitle: "工业机器人安全生产与实验室准入考评合格成绩单",
      system: "FANUC LR Mate 200iD/4S (紧凑短臂型) 教学实验平台准入认证中心",
      certificateSerial: rec.id,
      studentInfo: {
        name: rec.studentName,
        studentId: rec.studentId,
        instructor: getStoredStudent().instructor,
        laboratory: "工业机器人虚拟仿真实验室"
      },
      assessmentSummary: {
        totalScore: rec.score,
        maxScore: 100,
        passingThreshold: 80,
        isQualified: rec.isPassed,
        status: rec.isPassed ? "准入考核通过 (QUALIFIED)" : "未通过考核 (UNQUALIFIED)",
        correctAnswers: `${rec.correctCount} / ${rec.totalQuestions}`,
        examinationTime: rec.date,
        validityPeriod: rec.isPassed ? "自考核之日起 1 个学年" : "不适用"
      },
      detailedQuestionAudit: QUESTIONS.map((q, idx) => ({
        index: idx + 1,
        question: q.text,
        userSelected: q.options[rec.userAnswers[idx] ?? 0] || '未作答',
        isCorrect: rec.userAnswers[idx] === q.correct,
        correctAnswer: q.options[q.correct],
        safetyStandardExplanation: q.analysis
      })),
      issuerSignature: "工业机器人实验室安全管理委员会",
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `工业机器人准入成绩单_${rec.studentName}_${rec.score}分.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Export / Print formatted HTML certificate
  const exportPrintableCertificate = (rec: ExamRecord) => {
    const htmlContent = `
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <title>工业机器人实验室准入合格证书 - ${rec.studentName}</title>
  <style>
    body { font-family: 'PingFang SC', 'Microsoft YaHei', sans-serif; background: #f8fafc; color: #1e293b; padding: 30px; margin: 0; }
    .cert-card { max-width: 800px; margin: 0 auto; background: #fff; border: 3px double #2563eb; border-radius: 12px; padding: 40px; box-shadow: 0 10px 25px rgba(0,0,0,0.1); position: relative; }
    .header { text-align: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 25px; }
    .title { font-size: 26px; font-weight: 800; color: #0f172a; margin: 5px 0; letter-spacing: 2px; }
    .subtitle { font-size: 13px; color: #64748b; font-family: monospace; letter-spacing: 1px; }
    .badge { display: inline-block; padding: 6px 16px; border-radius: 9999px; font-weight: bold; font-size: 14px; margin-top: 10px; background: ${rec.isPassed ? '#dcfce7; color: #166534;' : '#fee2e2; color: #991b1b;'} }
    .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 25px 0; background: #f8fafc; padding: 18px; border-radius: 8px; border: 1px solid #e2e8f0; font-size: 14px; }
    .score-banner { text-align: center; margin: 25px 0; padding: 20px; background: ${rec.isPassed ? '#f0fdf4' : '#fef2f2'}; border-radius: 8px; border: 1px solid ${rec.isPassed ? '#86efac' : '#fca5a5'}; }
    .score-number { font-size: 48px; font-weight: 900; color: ${rec.isPassed ? '#16a34a' : '#dc2626'}; }
    .stamp { position: absolute; right: 50px; bottom: 60px; width: 140px; height: 140px; border: 3px solid #dc2626; border-radius: 50%; color: #dc2626; font-weight: 900; display: flex; flex-direction: column; align-items: center; justify-content: center; transform: rotate(-15deg); opacity: 0.85; pointer-events: none; text-align: center; font-size: 13px; line-height: 1.3; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between; font-size: 12px; color: #64748b; }
    @media print { body { background: #fff; padding: 0; } .cert-card { box-shadow: none; border: 2px solid #000; } }
  </style>
</head>
<body>
  <div class="cert-card">
    <div class="header">
      <div style="font-size: 12px; font-weight: bold; color: #2563eb; letter-spacing: 2px;">工业机器人虚拟仿真实验室</div>
      <div class="title">工业机器人实验室安全准入考核合格凭证</div>
      <div class="subtitle">CERTIFICATE OF INDUSTRIAL ROBOTICS LABORATORY SAFETY QUALIFICATION</div>
      <div class="badge">${rec.isPassed ? '✔ 准入资格考核通过 (QUALIFIED)' : '✖ 准入考核未合格 (FAILED)'}</div>
    </div>

    <div class="info-grid">
      <div><strong>学员姓名：</strong>${rec.studentName}</div>
      <div><strong>学号/工号：</strong>${rec.studentId}</div>
      <div><strong>准入证书编号：</strong><span style="font-family: monospace;">${rec.id}</span></div>
      <div><strong>考核完成时间：</strong>${rec.date}</div>
      <div><strong>实训设备机型：</strong>FANUC LR Mate 200iD/4S (紧凑短臂型) / 六轴机械臂工作站</div>
      <div><strong>有效期限：</strong>${rec.isPassed ? '1 学年 (至次年同期)' : '需补考后激活'}</div>
    </div>

    <div class="score-banner">
      <div style="font-size: 14px; font-weight: bold; color: #475569;">最终考评成绩</div>
      <div class="score-number">${rec.score} <span style="font-size: 18px; font-weight: normal;">分</span></div>
      <div style="font-size: 12px; color: #64748b; margin-top: 5px;">
        满分 100 分 · 80 分及格 · 共 ${rec.totalQuestions} 道工业机器人安全选择题，答对 ${rec.correctCount} 题
      </div>
    </div>

    <p style="font-size: 13px; line-height: 1.6; color: #334155; margin-top: 20px;">
      兹证明该学员已系统完成《工业机器人实验室安全规程》、《紧急停止与使能开关操作规范》、《手动示教与自动模式防护》及《机器人工作包络面安全管理》之理论考核与技能要点认知，具备进入工业机器人工作站进行实践操作的基础安全资质。
    </p>

    <div class="stamp">
      <div>工业机器人教学</div>
      <div style="font-size: 15px; margin: 2px 0;">实验室安全</div>
      <div>准入认证章</div>
      <div style="font-size: 9px; margin-top: 3px;">${rec.id.slice(0, 10)}</div>
    </div>

    <div class="footer">
      <div>指导教师：${getStoredStudent().instructor}</div>
      <div>验证编码：${rec.id}</div>
    </div>
  </div>
  <script>window.onload = function() { window.print(); };</script>
</body>
</html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const w = window.open(url, '_blank');
    if (!w) {
      // If popup blocked, download as HTML file
      const link = document.createElement('a');
      link.href = url;
      link.download = `工业机器人准入证书_${rec.studentName}_${rec.score}分.html`;
      link.click();
    }
  };

  const copyCertToClipboard = (rec: ExamRecord) => {
    const text = `【工业机器人实验室准入合格凭证】
学员：${rec.studentName} (${rec.studentId})
考核成绩：${rec.score} 分 (${rec.isPassed ? '通过' : '未通过'})
证书编号：${rec.id}
考核时间：${rec.date}
实训机型：FANUC LR Mate 200iD/4S (紧凑短臂型)
指导教师：${getStoredStudent().instructor}
验证状态：安全考核系统已备案认证`;

    navigator.clipboard.writeText(text).then(() => {
      setCopyFeedback(true);
      setTimeout(() => setCopyFeedback(false), 2000);
    });
  };

  const currentQuestion = QUESTIONS[currentStep];
  const score = calculateScore();
  const isPassed = score >= 80;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Student Identity and History Top Bar */}
      <div className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <User className="w-4 h-4 text-blue-600" />
            <span>姓名:</span>
            <input
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="请输入姓名"
              className="px-2.5 py-1 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-500 w-28 bg-slate-50 font-medium"
            />
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <span>学号:</span>
            <input
              type="text"
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              placeholder="学号/工号"
              className="px-2.5 py-1 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-500 w-32 bg-slate-50 font-mono"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto justify-end">
          <button
            onClick={() => setShowHistoryModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition"
          >
            <History className="w-3.5 h-3.5 text-slate-500" />
            查看考核存档 ({examHistory.length})
          </button>
        </div>
      </div>

      {/* Main Quiz Box / Result View */}
      {showResult && currentRecord ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200"
        >
          {/* Certificate Banner */}
          <div className={`p-8 text-center relative overflow-hidden ${currentRecord.isPassed ? 'bg-gradient-to-b from-green-50 to-emerald-50/30' : 'bg-gradient-to-b from-red-50 to-orange-50/30'}`}>
            <div className="flex justify-center mb-4">
              {currentRecord.isPassed ? (
                <div className="w-20 h-20 bg-green-100 rounded-2xl shadow-inner flex items-center justify-center border-2 border-green-200">
                  <Award className="w-12 h-12 text-green-600" />
                </div>
              ) : (
                <div className="w-20 h-20 bg-red-100 rounded-2xl shadow-inner flex items-center justify-center border-2 border-red-200">
                  <AlertTriangle className="w-12 h-12 text-red-600" />
                </div>
              )}
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold mb-3 border font-mono">
              <span className={`w-2 h-2 rounded-full ${currentRecord.isPassed ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
              考评档案编号: {currentRecord.id}
            </div>

            <h2 className="text-2xl font-bold text-slate-900 mb-1">
              {currentRecord.isPassed ? '恭喜！通过机器人实验室安全准入考核' : '考核未达标 (需达到 80 分)'}
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              考评对象：<strong className="text-slate-800">{currentRecord.studentName}</strong> ({currentRecord.studentId}) · 答对 {currentRecord.correctCount}/{currentRecord.totalQuestions} 题
            </p>

            <div className="my-4">
              <span className={`text-5xl font-black font-mono tracking-tight ${currentRecord.isPassed ? 'text-green-600' : 'text-red-600'}`}>
                {currentRecord.score}
              </span>
              <span className="text-lg font-bold text-slate-400 ml-1">分</span>
            </div>

            <p className="text-xs text-slate-600 max-w-md mx-auto mb-4 leading-relaxed">
              {currentRecord.isPassed 
                ? '成绩已自动录入实验室安全管理数据库，本年度内有效。您现已具备 FANUC LR Mate 200iD/4S (紧凑短臂型) 机器人实验台的实机操作与上电调试资格。' 
                : '安全生产责任重于泰山。请仔细查阅下方错题知识点，强化掌握急停与防护规范后重新参加考核。'}
            </p>

            {/* Generated CSV Download Link Card with 考核时间, 得分, 合格状态 */}
            {csvDownloadInfo && (
              <div className="max-w-xl mx-auto mb-6 p-4 bg-emerald-50/90 border border-emerald-200 rounded-xl text-left shadow-xs">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg shrink-0 mt-0.5">
                      <FileSpreadsheet className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-slate-800">
                          成绩记录已生成 CSV 文件下载链接
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${currentRecord.isPassed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {currentRecord.isPassed ? '合格' : '未合格'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 mt-1 space-y-0.5">
                        <div>
                          <span className="text-slate-400">考核时间：</span>
                          <strong className="text-slate-700 font-mono">{currentRecord.date}</strong>
                        </div>
                        <div className="flex items-center gap-3">
                          <span>
                            <span className="text-slate-400">得分：</span>
                            <strong className={currentRecord.isPassed ? 'text-green-600 font-mono' : 'text-red-600 font-mono'}>
                              {currentRecord.score} 分
                            </strong>
                          </span>
                          <span>
                            <span className="text-slate-400">合格状态：</span>
                            <strong className={currentRecord.isPassed ? 'text-green-700' : 'text-red-700'}>
                              {currentRecord.isPassed ? '合格 (准入认证通过)' : '未合格 (需补考)'}
                            </strong>
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <a
                    href={csvDownloadInfo.url}
                    download={csvDownloadInfo.filename}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition shadow-sm shrink-0 self-stretch sm:self-auto justify-center"
                    title="点击下载考核记录 CSV 文件"
                  >
                    <Download className="w-4 h-4" />
                    下载 CSV 成绩文件
                  </a>
                </div>
              </div>
            )}

            {/* Action buttons: Save & Export */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {csvDownloadInfo ? (
                <a 
                  href={csvDownloadInfo.url}
                  download={csvDownloadInfo.filename}
                  className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition shadow-sm"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  导出成绩 (CSV)
                </a>
              ) : (
                <button 
                  onClick={() => downloadRecordCSV(currentRecord)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition shadow-sm"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  导出成绩 (CSV)
                </button>
              )}

              <button 
                onClick={() => exportRecordJSON(currentRecord)}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold transition shadow-sm"
              >
                <Download className="w-4 h-4" />
                导出成绩单 (JSON)
              </button>

              <button 
                onClick={() => copyCertToClipboard(currentRecord)}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition border border-slate-200"
              >
                {copyFeedback ? <Check className="w-4 h-4 text-green-600" /> : <FileCheck className="w-4 h-4" />}
                {copyFeedback ? '已复制认证信息' : '复制合格认证信息'}
              </button>

              <button 
                onClick={restartQuiz}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition border border-slate-200"
              >
                <RefreshCcw className="w-4 h-4" />
                重新测试
              </button>
            </div>
          </div>
          
          {/* Detailed Question Review */}
          <div className="p-6 border-t border-slate-100 bg-white">
            <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
                逐题审核与安全规范解析报告
              </span>
              <span className="text-xs font-normal text-slate-500">
                10题全部解析
              </span>
            </h3>

            <div className="space-y-3.5">
              {QUESTIONS.map((q, idx) => {
                const userAns = currentRecord.userAnswers[idx];
                const isCorrect = userAns === q.correct;
                return (
                  <div key={idx} className={`p-4 rounded-xl border text-xs transition-all ${isCorrect ? 'bg-slate-50/70 border-slate-200' : 'bg-red-50/50 border-red-200'}`}>
                    <div className="flex items-start gap-3">
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                      )}
                      <div className="flex-1 space-y-1.5">
                        <p className="font-bold text-slate-800 leading-snug">
                          {idx + 1}. {q.text}
                        </p>
                        
                        <div className="flex flex-wrap items-center gap-3 text-[11px]">
                          <span className={isCorrect ? 'text-green-700 font-semibold' : 'text-red-700 font-semibold'}>
                            您的作答: {userAns !== null ? q.options[userAns] : '未作答'}
                          </span>
                          {!isCorrect && (
                            <span className="text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                              正确答案: {q.options[q.correct]}
                            </span>
                          )}
                        </div>

                        <div className="text-[11px] text-slate-500 bg-white/80 p-2.5 rounded-lg border border-slate-100 mt-1 leading-relaxed">
                          <strong className="text-slate-700">安全规范解析：</strong>{q.analysis}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      ) : (
        /* Quiz Interactive Question Form */
        <div className="bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          {/* Quiz Header */}
          <div className="bg-slate-900 p-6 text-white relative">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-base font-bold flex items-center gap-2">
                    工业机器人安全准入考核
                    <span className="px-2 py-0.5 bg-blue-500/30 text-blue-300 border border-blue-400/30 rounded text-[10px] font-mono">
                      FANUC LR Mate 200iD/4S (紧凑短臂工作站)
                    </span>
                  </h2>
                  <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">
                    考生: {studentName} ({studentId}) · 答卷可自动归档导出
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-slate-400 mb-0.5 font-bold">试题进度</p>
                <p className="text-lg font-mono font-bold text-amber-400">{currentStep + 1} / {QUESTIONS.length}</p>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-blue-500"
                initial={{ width: 0 }}
                animate={{ width: `${((currentStep + 1) / QUESTIONS.length) * 100}%` }}
              />
            </div>
          </div>

          {/* Question Area */}
          <div className="p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentStep}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="min-h-[280px]"
              >
                <div className="flex items-center gap-2 text-xs font-bold text-blue-600 mb-2">
                  <span>第 {currentStep + 1} 题 (单选 · 10分)</span>
                </div>
                
                <h3 className="text-base font-bold text-slate-800 mb-6 leading-relaxed">
                  {currentQuestion.text}
                </h3>
                
                <div className="space-y-3">
                  {currentQuestion.options.map((option, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleAnswerSelect(idx)}
                      className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between group ${
                        userAnswers[currentStep] === idx 
                          ? 'bg-blue-50/80 border-blue-500 text-blue-900 shadow-sm ring-1 ring-blue-500' 
                          : 'bg-white border-slate-200 text-slate-700 hover:border-blue-300 hover:bg-slate-50'
                      }`}
                    >
                      <span className="text-xs font-medium leading-relaxed">{option}</span>
                      {userAnswers[currentStep] === idx && (
                        <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center shrink-0 ml-3">
                          <div className="w-2 h-2 bg-white rounded-full" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Footer Controls */}
          <div className="p-5 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
            <button 
              onClick={prevStep}
              disabled={currentStep === 0}
              className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4 rotate-180" />
              上一题
            </button>
            
            <div className="flex items-center gap-3">
              <span className="text-[11px] text-slate-500 hidden sm:inline">
                {userAnswers[currentStep] !== null ? '已选择答案' : '请先选择一个选项'}
              </span>
              <button 
                onClick={nextStep}
                disabled={userAnswers[currentStep] === null}
                className={`flex items-center gap-1.5 px-6 py-2.5 rounded-lg text-xs font-bold transition shadow-sm ${
                  userAnswers[currentStep] !== null 
                    ? 'bg-blue-600 text-white hover:bg-blue-700' 
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                {currentStep === QUESTIONS.length - 1 ? '提交试卷并归档' : '下一题'}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* History Records Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div 
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden text-slate-800"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-sm">准入考核历史存档记录</h3>
              </div>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                ✕
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              {examHistory.length === 0 ? (
                <div className="text-center py-12 text-slate-400 text-xs">
                  暂无历史考评记录，完成一次测试后将自动保存在此。
                </div>
              ) : (
                examHistory.map((rec, i) => (
                  <div key={rec.id || i} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-white transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${rec.isPassed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                          {rec.isPassed ? '考核通过' : '未合格'}
                        </span>
                        <strong className="text-slate-800 text-sm">{rec.score} 分</strong>
                        <span className="text-slate-400 font-mono text-[10px]">({rec.studentName} · {rec.studentId})</span>
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-3">
                        <span>时间: {rec.date}</span>
                        <span>编号: {rec.id}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <button
                        onClick={() => downloadRecordCSV(rec)}
                        className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 rounded border border-slate-200 text-[11px] font-medium flex items-center gap-1 transition"
                        title="导出 CSV 成绩单"
                      >
                        <FileSpreadsheet className="w-3 h-3 text-emerald-600" />
                        CSV
                      </button>
                      <button
                        onClick={() => exportRecordJSON(rec)}
                        className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 rounded border border-slate-200 text-[11px] font-medium flex items-center gap-1 transition"
                        title="导出 JSON"
                      >
                        <Download className="w-3 h-3 text-slate-600" />
                        JSON
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap justify-between items-center gap-2 text-xs">
              <div className="flex items-center gap-3">
                {examHistory.length > 0 && (
                  <>
                    <button
                      onClick={downloadAllHistoryCSV}
                      className="px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg border border-emerald-200 text-xs font-semibold flex items-center gap-1.5 transition"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
                      导出全部历史记录 (CSV)
                    </button>
                    <button
                      onClick={clearAllHistory}
                      className="text-red-500 hover:text-red-700 flex items-center gap-1 transition text-[11px]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      清空历史存档
                    </button>
                  </>
                )}
              </div>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold transition ml-auto"
              >
                关闭
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
