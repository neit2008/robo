import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
  Compass,
  PenLine,
  Save,
  Landmark,
  Cpu,
  ShieldCheck,
  Factory,
  Orbit
} from 'lucide-react';
import { StudentProfile } from '../types/student';
import { getIdeologyRecord, saveIdeologyRecord, IdeologyStudyRecord } from '../types/labRecords';

import reducerImg from '../assets/images/ideology_domestic_reducer_1796655381841.jpg';
import spaceArmImg from '../assets/images/ideology_space_arm_1796655380841.jpg';
import safetyCraftsmanImg from '../assets/images/ideology_safety_craftsman_1796655379826.jpg';
import lighthouseFactoryImg from '../assets/images/ideology_lighthouse_factory_1796655382709.jpg';

export interface IdeologicalCase {
  id: string;
  index: string;
  shortTitle: string;
  title: string;
  theme: string;
  category: string;
  image: string;
  imageAlt: string;
  linkedModuleHref: string;
  linkedModuleLabel: string;
  metrics: { label: string; value: string; unit?: string }[];
  background: string;
  breakthrough: string;
  coreQuote: { text: string; source: string };
  knowledgeMappings: { concept: string; detail: string }[];
  ethicsScenario: {
    question: string;
    options: string[];
    correctIndex: number;
    analysis: string;
  };
  reflectionGuide: string;
}

export const IDEOLOGICAL_CASES: IdeologicalCase[] = [
  {
    id: 'domestic-reducer',
    index: '01',
    shortTitle: '核心零部件突围',
    title: '打破精密减速器“卡脖子”封锁：国产工业机器人的自主攻坚之路',
    theme: '科技自立自强 · 制造强国担当',
    category: '关键核心技术攻关',
    image: reducerImg,
    imageAlt: '工业机器人高精密 RV 摆线针轮减速器与谐波减速器工程组件',
    linkedModuleHref: '#roboguide',
    linkedModuleLabel: '前往六轴示教工作站验证定位精度',
    metrics: [
      { label: '重复定位精度目标', value: '±0.013', unit: 'mm' },
      { label: '精密减速器成本占比', value: '~35', unit: '%' },
      { label: '国产机器人市场份额', value: '50+', unit: '%' }
    ],
    background:
      '精密减速器（RV 减速器与谐波减速器）、高性能伺服电机与控制器并称工业机器人三大核心零部件，占整机成本近 70%。本世纪初，全球精密减速器市场长期被国外少数巨头垄断，我国工业机器人产业面临“高价买芯、交期受制、技术封锁”的严峻困境，极大制约了高端装备自主化进程。',
    breakthrough:
      '面对技术壁垒，国内产学研团队扎根基础材料热处理、齿形修形算法与微米级磨削工艺，历经十余年持续攻关：从最初寿命不足千小时、回差超标，逐步突破摆线针轮齿面修形与柔轮疲劳寿命瓶颈，实现国产谐波与 RV 减速器精度达到角分级别、寿命突破万小时。自主核心部件的成熟推动我国工业机器人装机量连续稳居全球首位，国产品牌市场占比历史性跨越半数大关。',
    coreQuote: {
      text: '关键核心技术是要不来、买不来、讨不来的。只有把核心技术掌握在自己手中，才能真正掌握竞争和发展的主动权。',
      source: '制造强国战略工程实践启示'
    },
    knowledgeMappings: [
      {
        concept: '关节回差与重复定位精度',
        detail: '六轴机器人在 FANUC 示教工作站中能够稳定达到 ±0.013mm 级重复定位精度，根本物理前提在于各关节减速器极低的反向间隙与高扭转刚度。'
      },
      {
        concept: '惯量匹配与伺服动态响应',
        detail: '减速比不仅放大输出转矩，还按减速比平方折算负载转动惯量，直接决定启停阶段的轨迹跟踪精度与加加速度（Jerk）抑振表现。'
      },
      {
        concept: '国产化软硬件生态衔接',
        detail: '在熟悉 FANUC 等国际主流示教指令语法的同时，理解底层运动学与插补控制原理，才能为国产机器人控制器研发贡献自主算法。'
      }
    ],
    ethicsScenario: {
      question:
        '某智能制造企业在进行产线升级时，面临采购国外成熟方案与支持经过严苛测试达标的国产精密减速器方案的抉择。作为青年机器人工程师，以下哪种工程思维最符合“科技自立自强与实事求是”的精神？',
      options: [
        '盲目排斥一切国外先进技术，不经过疲劳与精度验证就直接上线国产样件',
        '以严谨的实测精度、寿命与温升数据为依据，在达标工位积极验证并协同上游迭代完善国产核心部件',
        '认为基础机械工艺差距无法弥补，永远依赖进口整机与闭源控制系统',
        '只关注程序界面美观，忽视底层减速器回差对实际产线良率的影响'
      ],
      correctIndex: 1,
      analysis:
        '科技自立自强既需要敢于打破垄断的志气，也必须坚持尊重客观工程规律的科学态度。通过严谨的精度测试、工况验证与产学研协同迭代，才是国产高端装备行稳致远的正确路径。'
    },
    reflectionGuide: '结合本实验平台中机械臂定位精度与关节传动的体会，谈谈新时代智能制造工程师如何看待“卡脖子”技术攻关与工匠精神。'
  },
  {
    id: 'space-station-arm',
    index: '02',
    shortTitle: '太空机械臂巡宇',
    title: '问天巡宇的毫米级舞步：空间站机械臂与严慎细实的航天精神',
    theme: '载人航天精神 · 严慎细实与协同创新',
    category: '国家重大工程与运动学',
    image: spaceArmImg,
    imageAlt: '轨道空间站多自由度机械臂在近地轨道开展精准作业',
    linkedModuleHref: '#matlab',
    linkedModuleLabel: '前往三自由度运动学模块验证奇异诊断',
    metrics: [
      { label: '核心舱大臂展开长度', value: '10.2', unit: 'm' },
      { label: '最大在轨承载能力', value: '25', unit: '吨' },
      { label: '大小臂级联组合臂展', value: '14.5', unit: 'm' }
    ],
    background:
      '在中国空间站建造与运营任务中，空间机械臂肩负着航天员出舱托举、舱段转位对接、舱外载荷照料与巡检等高难度使命。与地面固定基座工业机器人不同，太空机械臂运行在微重力、高低温剧烈交变（-100℃ 至 +120℃）和强空间辐射环境中，且一旦发生轨迹失控或奇异位形锁死，地面无法直接派人现场维修。',
    breakthrough:
      '中国航天科技团队采用七自由度冗余构型与双末端对称设计，使机械臂能够像尺蠖一样在空间站舱表自主“爬行”转移；问天实验舱小机械臂进一步实现毫米级精操作，并可与大臂在轨对接形成 14.5 米组合臂。研制团队对每一组 D-H 坐标变换、雅可比矩阵奇异点规避算法与关节容错控制进行了成千上万次地面数字孪生仿真和半物理验证，最终在太空中实现了舱段转位与托举作业百分之百精准成功。',
    coreQuote: {
      text: '严肃认真、周到细致、稳妥可靠、万无一失——航天工程中的每一个小数点，都连接着国家荣誉与航天员的生命安全。',
      source: '载人航天“严慎细实”工作作风'
    },
    knowledgeMappings: [
      {
        concept: 'Denavit-Hartenberg (D-H) 建模规范',
        detail: '本实验三自由度机械臂所推导的齐次变换矩阵 T₃⁰，正是空间站七自由度机械臂正运动学级联求解的数学基石。'
      },
      {
        concept: '雅可比矩阵与奇异位形规避',
        detail: '当雅可比矩阵行列式 det(J) → 0 时，末端微小速度需求会导致关节角速度趋于无穷大。在轨任务必须像本实验奇异诊断一样提前识别并规避奇异区。'
      },
      {
        concept: '先仿真、后真机的数字孪生理念',
        detail: '空间站机械臂每次出舱任务前均须完成全流程离线仿真演练，这与我们开展虚拟仿真实验后再上真机实操的工程逻辑完全一致。'
      }
    ],
    ethicsScenario: {
      question:
        '在三自由度或空间机械臂轨迹规划中，仿真计算提示路径某一点的雅可比行列式接近零（出现奇异位形预警），但该路径耗时最短。此时正确的工程决策应为？',
      options: [
        '忽略奇异警告，强行以最高速度冲过该位姿以节省时间',
        '重新优化过渡航路点或引入阻尼最小二乘避奇异策略，确保全路径可操作度良态与执行安全',
        '直接修改仿真判据阈值，让系统不再显示奇异报警',
        '关闭伺服过载保护，让电机承受超额转矩强行通过'
      ],
      correctIndex: 1,
      analysis:
        '在重大工程与自动化产线中，严禁掩盖异常数据或绕过安全边界。通过重新规划路径与数学避奇异算法保证系统鲁棒性，正是“严慎细实”工程素养的直接体现。'
    },
    reflectionGuide: '结合你在 D-H 运动学建模与雅可比奇异分析中的实验体验，谈谈数学推导严谨性对国家重大工程可靠性的意义。'
  },
  {
    id: 'safety-ethics',
    index: '03',
    shortTitle: '安全伦理与红线',
    title: '毫厘之间的生命红线：工业机器人安全规范与工程伦理底线',
    theme: '人民至上、生命至上 · 敬畏规程与工匠精神',
    category: '工程安全伦理教育',
    image: safetyCraftsmanImg,
    imageAlt: '工程技术人员在安全围栏外规范手持示教器进行六轴工业机器人作业检查',
    linkedModuleHref: '#safety',
    linkedModuleLabel: '返回实验室安全准入考评巩固红线',
    metrics: [
      { label: 'T1 手动示教限速红线', value: '≤ 250', unit: 'mm/s' },
      { label: '实验室准入合格标准', value: '≥ 80', unit: '分' },
      { label: '安全回路一票否决', value: '100', unit: '%' }
    ],
    background:
      '现代工业机器人具备高刚度、大转矩和高速动态响应特性，自动模式下末端线速度可达数米每秒。在国内外自动化工厂发展史上，曾多次发生因操作人员图省事跨入安全围栏、私自短接安全门互锁开关或检修未执行上锁挂牌（LOTO）制度而导致的严重机械伤害事故。每一次事故都在警示我们：技术越强大，安全伦理的防线就必须筑得越牢固。',
    breakthrough:
      '国际标准 ISO 10218 与我国强制性国家标准 GB 11291 将“以人为本、本质安全”刻入每一项硬件设计之中：示教器背部的三段式使能开关（Deadman Switch）既防松手失控又防惊恐死握；安全门采用双通道硬件互锁，杜绝软件绕过；T1 手动示教速度被固件锁死在 250mm/s 以内。本实验平台严格实行安全准入 80 分硬门槛与真实成绩归档，正是为了将“生命至上、敬畏规程”转化为每位工科学子的职业本能。',
    coreQuote: {
      text: '人命关天，发展决不能以牺牲人的生命为代价。这必须作为一条不可逾越的红线。',
      source: '安全生产底线思维与工程伦理准则'
    },
    knowledgeMappings: [
      {
        concept: '三段式使能开关与人因安全设计',
        detail: '轻握中段导通、松手或紧握到底均立即断电抱闸，体现了工业装备对人类应急生理本能的深刻人文关怀。'
      },
      {
        concept: '上锁挂牌 (LOTO) 与双通道安全互锁',
        detail: '控制柜检修断电并由作业者本人挂锁，安全门开关接入独立硬件安全回路，确保人身安全不依赖口头约定而由物理机制刚性兜底。'
      },
      {
        concept: '诚信考评与真实实验数据留痕',
        detail: '如实记录安全考核分数与操作点位、拒绝弄虚作假，是工程伦理中“诚实守信、对工程质量终身负责”的基本底线。'
      }
    ],
    ethicsScenario: {
      question:
        '在实训或工厂现场调试机器人点位时，同组同学为了节省开关安全门的时间，提议用磁铁吸附在安全门互锁传感器上“欺骗”系统保持运行。作为安全负责人，你应当？',
      options: [
        '只要大家动作小心一点，可以临时短接一次加快进度',
        '坚决制止违规短接行为，向同伴说明自动模式高速碰撞风险，严格按照 T1 限速与随身携带示教器规范操作',
        '默许同伴操作，自己站远一点避免担责',
        '等指导教师巡查过来之前再把磁铁取下来'
      ],
      correctIndex: 1,
      analysis:
        '私自短接安全互锁是工业现场最致命的违规红线之一。具备工程伦理担当的工程师必须坚持原则，敢于对违规操作说“不”，切实守护自己与他人的生命安全。'
    },
    reflectionGuide: '结合实验室安全准入考评（80分红线）及真机实操防护要求，谈谈你对“工程伦理责任”与“诚信记录实验数据”的理解。'
  },
  {
    id: 'lighthouse-factory',
    index: '04',
    shortTitle: '灯塔工厂与智造',
    title: '新能源汽车“黑灯工厂”：以新质生产力领跑绿色智能制造',
    theme: '新质生产力 · 绿色智造与产业报国',
    category: '智能制造产业升级',
    image: lighthouseFactoryImg,
    imageAlt: '现代新能源汽车智能焊装车间内多台六轴工业机器人协同焊接车身',
    linkedModuleHref: '#roboguide',
    linkedModuleLabel: '前往示教仿真优化轨迹平滑度评分',
    metrics: [
      { label: '焊装主线自动化率', value: '98+', unit: '%' },
      { label: '整车节拍下线速度', value: '~60', unit: '秒/台' },
      { label: '离线仿真缩短调试周期', value: '50', unit: '%' }
    ],
    background:
      '随着全球新一轮科技革命和产业变革深入演进，制造业正加速向高端化、智能化、绿色化转型。在传统汽车制造时代，车身焊装车间弧光闪烁、高温粉尘弥漫，高强度重复劳动不仅损害工人健康，也难以满足现代新能源汽车铝合金一体压铸与高强钢车身对毫米级焊点一致性的严苛要求。',
    breakthrough:
      '如今，在中国新能源汽车“世界灯塔工厂”焊装车间中，数百台六轴工业机器人组成高效协同的“钢铁森林”，实现了 98% 以上的自动化率与约 60 秒下线一台白车身的中国速度。工程师们借助 ROBOGUIDE 等离线仿真平台，在虚拟空间完成多机防干涉编排与加加速度（Jerk）平滑优化，不仅把现场停机调试周期缩短一半，更有效降低伺服峰值电流与能耗，把工人从恶劣繁重的岗位解放出来，转型为驾驭智能产线的新型技术人才。',
    coreQuote: {
      text: '发展新质生产力是推动高质量发展的内在要求和重要着力点，要以科技创新推动产业创新，加快建设现代化产业体系。',
      source: '智能制造与绿色低碳转型实践'
    },
    knowledgeMappings: [
      {
        concept: '离线编程与虚拟调试 (ROBOGUIDE)',
        detail: '在离线环境中提前完成点位示教、节拍测算与碰撞检测，大幅降低真机试错成本，体现数字化赋能实体制造的高效优势。'
      },
      {
        concept: 'CNT 平滑过渡与加加速度 (Jerk) 优化',
        detail: '合理配置 FINE 与 CNT50/CNT100 过渡参数，降低关节启停冲击，既提升产线节拍，又减少机械磨损与电能损耗，契合“双碳”绿色制造理念。'
      },
      {
        concept: '复合型智能制造人才培养',
        detail: '将机械结构、运动学数学模型、示教编程与工业现场工艺融会贯通，成长为能够驾驭未来灯塔工厂的卓越工程师。'
      }
    ],
    ethicsScenario: {
      question:
        '在汽车焊装机器人示教编程中，某同学在所有非精定位的空中避障过渡点全部使用 FINE（完全停顿）而非合理的 CNT 平滑过渡，造成机械臂频繁剧烈急启急停。从工程优化与绿色智造角度看，这会带来什么问题？',
      options: [
        '没有任何影响，机器人越顿挫说明电机动力越强劲',
        '会显著增大关节加加速度（Jerk）与机械冲击磨损，拉长生产节拍并增加伺服系统无功损耗',
        '能够提高车身焊接强度，应该在所有点位都强制使用 FINE',
        '只会影响仿真界面的动画流畅度，不影响真实工业机器人寿命'
      ],
      correctIndex: 1,
      analysis:
        '在精确作业点（如抓取/焊接点）应使用 FINE 保证精度，而在空中过渡点采用合理的 CNT 连续平滑过渡，能够显著降低 Jerk 冲击、延长减速器寿命并降低产线综合能耗，这正是精益智造的工程智慧。'
    },
    reflectionGuide: '结合离线示教轨迹优化（FINE/CNT 与 Jerk 平滑度）对提质降耗的作用，谈谈你未来投身中国智能制造产业的职业愿景。'
  }
];

interface IdeologicalCasesSectionProps {
  student: StudentProfile;
  onRequestLogin?: () => void;
}

export const IdeologicalCasesSection: React.FC<IdeologicalCasesSectionProps> = ({
  student,
  onRequestLogin
}) => {
  const [activeCaseId, setActiveCaseId] = useState<string>(IDEOLOGICAL_CASES[0].id);
  const [activeTab, setActiveTab] = useState<'story' | 'mapping' | 'reflection'>('story');
  const [studiedIds, setStudiedIds] = useState<string[]>([IDEOLOGICAL_CASES[0].id]);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [reflectionText, setReflectionText] = useState<string>('');
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [imgErrorMap, setImgErrorMap] = useState<Record<string, boolean>>({});

  // Load saved ideology record for current student
  useEffect(() => {
    const existing = getIdeologyRecord(student.studentId);
    if (existing && (!student.studentId || existing.studentId === student.studentId)) {
      const mergedStudied = Array.from(
        new Set([...(existing.studiedCaseIds || []), IDEOLOGICAL_CASES[0].id])
      );
      setStudiedIds(mergedStudied);
      setQuizAnswers(existing.quizAnswers || {});
      setReflectionText(existing.reflectionText || '');
    } else {
      setStudiedIds([IDEOLOGICAL_CASES[0].id]);
      setQuizAnswers({});
      setReflectionText('');
    }
  }, [student.studentId]);

  const activeCase =
    IDEOLOGICAL_CASES.find(c => c.id === activeCaseId) || IDEOLOGICAL_CASES[0];

  const persistProgress = (
    nextStudied: string[],
    nextQuizzes: Record<string, number>,
    nextReflection: string
  ) => {
    const record: IdeologyStudyRecord = {
      studentId: student.studentId || 'GUEST',
      studentName: student.studentName || '未登录学员',
      studiedCaseIds: nextStudied,
      quizAnswers: nextQuizzes,
      reflectionText: nextReflection,
      selectedTheme: activeCase.theme,
      updatedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
      timestamp: Date.now()
    };
    saveIdeologyRecord(record);
  };

  const handleSelectCase = (caseId: string) => {
    setActiveCaseId(caseId);
    const nextStudied = studiedIds.includes(caseId)
      ? studiedIds
      : [...studiedIds, caseId];
    setStudiedIds(nextStudied);
    persistProgress(nextStudied, quizAnswers, reflectionText);
  };

  const handleAnswerScenario = (optionIdx: number) => {
    const nextQuizzes = { ...quizAnswers, [activeCase.id]: optionIdx };
    const nextStudied = studiedIds.includes(activeCase.id)
      ? studiedIds
      : [...studiedIds, activeCase.id];
    setQuizAnswers(nextQuizzes);
    setStudiedIds(nextStudied);
    persistProgress(nextStudied, nextQuizzes, reflectionText);
  };

  const handleSaveReflection = () => {
    if (!student.isLoggedIn && onRequestLogin) {
      onRequestLogin();
      return;
    }
    const trimmed = reflectionText.trim();
    if (trimmed.length < 15) {
      setSaveMessage('请结合实验感悟输入不少于 15 字的思政研学心得后再保存。');
      return;
    }
    persistProgress(studiedIds, quizAnswers, trimmed);
    setSaveMessage('思政研学记录与个人心得已归档保存，导出“综合实验全报告”时将自动同步展示。');
    setTimeout(() => setSaveMessage(null), 4000);
  };

  const handleInsertPromptTemplate = () => {
    const prefix = `通过研学《${activeCase.shortTitle}》思政案例并结合本平台实验操作，我深刻认识到：`;
    setReflectionText(prev => (prev.trim() ? `${prev.trim()}\n${prefix}` : prefix));
  };

  const selectedAnswer = quizAnswers[activeCase.id];
  const hasAnsweredCurrent = selectedAnswer !== undefined;
  const isCurrentCorrect = selectedAnswer === activeCase.ethicsScenario.correctIndex;
  const answeredQuizCount = Object.keys(quizAnswers).length;
  const hasSavedReflection = reflectionText.trim().length >= 15;

  const getFallbackIcon = (id: string) => {
    switch (id) {
      case 'domestic-reducer':
        return <Cpu className="w-10 h-10 text-slate-400" />;
      case 'space-station-arm':
        return <Orbit className="w-10 h-10 text-slate-400" />;
      case 'safety-ethics':
        return <ShieldCheck className="w-10 h-10 text-slate-400" />;
      default:
        return <Factory className="w-10 h-10 text-slate-400" />;
    }
  };

  return (
    <section
      id="ideology"
      className="py-20 px-4 sm:px-6 bg-white border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header: Clean Editorial Hierarchy, Zero-Pill Metadata */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-slate-200">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-red-700 tracking-wide mb-2">
              <Landmark className="w-4 h-4 shrink-0" />
              <span>课程思政示范专栏</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-slate-500 font-normal">智造强国 · 工程伦理 · 大国工匠</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight text-balance">
              工业机器人课程思政与大国工程案例
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2.5 leading-relaxed">
              将“科技自立自强、载人航天精神、工程安全伦理与新质生产力”有机融入机器人示教与运动学实验，在硬核工程计算中筑牢家国情怀与职业底线。
            </p>
          </div>

          {/* Unboxed Learning Progress Metadata */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 font-medium tabular-nums shrink-0">
            <span>
              已研学案例 <strong className="text-slate-900 font-mono">{studiedIds.length} / {IDEOLOGICAL_CASES.length}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>
              工程思辨完成 <strong className="text-slate-900 font-mono">{answeredQuizCount} / {IDEOLOGICAL_CASES.length}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className={hasSavedReflection ? 'text-emerald-700 font-semibold' : 'text-slate-500'}>
              {hasSavedReflection ? '思政心得已记录' : '待提交研学心得'}
            </span>
          </div>
        </div>

        {/* Interactive Case Selector Bar (4 Editorial Tabs) */}
        <div
          role="tablist"
          aria-label="课程思政案例选择"
          className="grid grid-cols-2 lg:grid-cols-4 gap-3 my-8"
        >
          {IDEOLOGICAL_CASES.map(item => {
            const isActive = item.id === activeCase.id;
            const isStudied = studiedIds.includes(item.id);
            const isQuizDone = quizAnswers[item.id] !== undefined;
            return (
              <button
                key={item.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => handleSelectCase(item.id)}
                className={`text-left px-4 py-3.5 rounded-xl border transition-all duration-150 cursor-pointer flex flex-col justify-between gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-700 ${
                  isActive
                    ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                    : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                  <span className={isActive ? 'text-red-300 font-semibold' : 'text-red-700 font-semibold'}>
                    案例 {item.index}
                  </span>
                  <span className={isActive ? 'text-slate-400' : 'text-slate-400'}>
                    {isQuizDone ? '已思辨' : isStudied ? '已研读' : '待学习'}
                  </span>
                </div>
                <div className="font-bold text-sm leading-snug truncate">
                  {item.shortTitle}
                </div>
                <div className={`text-[11px] truncate ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>
                  {item.category}
                </div>
              </button>
            );
          })}
        </div>

        {/* Two-Zone Main Showcase Layout (Balanced 12-Col Stretch) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Zone (5 cols): Visual Proof + Quantitative Engineering Metrics + Lab Link */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-slate-50 rounded-2xl border border-slate-200 overflow-hidden">
            <div>
              {/* 4:3 Editorial Image with Contrast Scrim & Resilient Fallback */}
              <div className="relative aspect-[4/3] w-full bg-slate-900 overflow-hidden">
                {!imgErrorMap[activeCase.id] ? (
                  <img
                    src={activeCase.image}
                    alt={activeCase.imageAlt}
                    referrerPolicy="no-referrer"
                    onError={() =>
                      setImgErrorMap(prev => ({ ...prev, [activeCase.id]: true }))
                    }
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-slate-800 to-slate-900 flex flex-col items-center justify-center p-6 text-center gap-3">
                    {getFallbackIcon(activeCase.id)}
                    <span className="text-sm font-semibold text-slate-200">
                      {activeCase.shortTitle}
                    </span>
                  </div>
                )}

                {/* Measured Contrast Scrim */}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent" />

                <div className="absolute bottom-0 inset-x-0 p-5 text-white">
                  <div className="text-[11px] font-medium text-red-300 tracking-wide mb-1">
                    {activeCase.theme}
                  </div>
                  <h3 className="text-lg font-bold leading-snug text-white">
                    {activeCase.title}
                  </h3>
                </div>
              </div>

              {/* Quantitative Engineering Evidence Strip */}
              <div className="grid grid-cols-3 divide-x divide-slate-200 border-b border-slate-200 bg-white">
                {activeCase.metrics.map((m, i) => (
                  <div key={i} className="p-4 text-center">
                    <div className="text-lg sm:text-xl font-bold text-slate-900 font-mono tabular-nums">
                      {m.value}
                      {m.unit && (
                        <span className="text-xs font-normal text-slate-500 ml-0.5">
                          {m.unit}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-1 leading-tight">
                      {m.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Quote & Direct Link to Hands-On Simulator */}
            <div className="p-5 flex flex-col justify-between gap-5 flex-1">
              <blockquote className="space-y-2">
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed italic">
                  “{activeCase.coreQuote.text}”
                </p>
                <footer className="text-[11px] text-slate-500 font-medium">
                  — {activeCase.coreQuote.source}
                </footer>
              </blockquote>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
                <span className="text-xs text-slate-500">实验联动验证</span>
                <a
                  href={activeCase.linkedModuleHref}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>{activeCase.linkedModuleLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Zone (7 cols): Progressive Disclosure Study Deck */}
          <div className="lg:col-span-7 flex flex-col bg-white rounded-2xl border border-slate-200 overflow-hidden">
            {/* Sub-Navigation Segmented Bar */}
            <div className="px-5 pt-4 pb-3 border-b border-slate-200 bg-slate-50/70 flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
                <button
                  onClick={() => setActiveTab('story')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTab === 'story'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  01. 案例事迹与突破
                </button>
                <button
                  onClick={() => setActiveTab('mapping')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTab === 'mapping'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  02. 专业知识点映射
                </button>
                <button
                  onClick={() => setActiveTab('reflection')}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    activeTab === 'reflection'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  03. 工程思辨与心得打卡
                </button>
              </div>

              <span className="text-[11px] text-slate-500 font-mono">
                案例 {activeCase.index} / 0{IDEOLOGICAL_CASES.length}
              </span>
            </div>

            {/* Tab Content Area */}
            <div className="p-6 flex-1 flex flex-col justify-between gap-6">
              {activeTab === 'story' && (
                <div className="space-y-6">
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-red-700 shrink-0" />
                      <span>时代背景与工程挑战</span>
                    </h4>
                    <p className="text-sm text-slate-600 leading-7">
                      {activeCase.background}
                    </p>
                  </div>

                  <div className="pt-5 border-t border-slate-100">
                    <h4 className="text-sm font-bold text-slate-900 mb-2 flex items-center gap-2">
                      <Compass className="w-4 h-4 text-blue-700 shrink-0" />
                      <span>自主突破与精神内核</span>
                    </h4>
                    <p className="text-sm text-slate-600 leading-7">
                      {activeCase.breakthrough}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <span className="text-xs text-slate-500">
                      下一步：查看该案例与机器人实验课程知识点的精确对应关系
                    </span>
                    <button
                      onClick={() => setActiveTab('mapping')}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      查看专业知识映射 →
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'mapping' && (
                <div className="space-y-5">
                  <div className="text-xs text-slate-500">
                    将思政价值引领具象化到《工业机器人认知与控制》的核心工程概念与实验操作中：
                  </div>

                  <div className="divide-y divide-slate-200 border-y border-slate-200">
                    {activeCase.knowledgeMappings.map((item, idx) => (
                      <div key={idx} className="py-4 flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-5">
                        <div className="sm:w-44 shrink-0">
                          <span className="text-[11px] font-mono text-slate-400 mr-1.5">
                            0{idx + 1}.
                          </span>
                          <span className="text-sm font-bold text-slate-900">
                            {item.concept}
                          </span>
                        </div>
                        <p className="text-sm text-slate-600 leading-relaxed flex-1">
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 flex items-center justify-between gap-4">
                    <span className="text-xs text-slate-500">
                      完成理论映射后，可进入工程伦理情景思辨并记录实验思政心得
                    </span>
                    <button
                      onClick={() => setActiveTab('reflection')}
                      className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      参与思辨与心得打卡 →
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'reflection' && (
                <div className="space-y-6">
                  {/* Ethics / Value Scenario Question */}
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <h4 className="text-sm font-bold text-slate-900">
                        工程伦理情景思辨
                      </h4>
                      {hasAnsweredCurrent && (
                        <span
                          className={`inline-flex items-center gap-1 text-xs font-semibold ${
                            isCurrentCorrect ? 'text-emerald-700' : 'text-amber-700'
                          }`}
                        >
                          {isCurrentCorrect ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>判断准确</span>
                            </>
                          ) : (
                            <>
                              <XCircle className="w-3.5 h-3.5" />
                              <span>请参考解析重新思考</span>
                            </>
                          )}
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-700 leading-relaxed mb-3">
                      {activeCase.ethicsScenario.question}
                    </p>

                    <div className="space-y-2">
                      {activeCase.ethicsScenario.options.map((opt, idx) => {
                        const isPicked = selectedAnswer === idx;
                        const isRight = idx === activeCase.ethicsScenario.correctIndex;

                        let optionStyle =
                          'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300';
                        if (hasAnsweredCurrent) {
                          if (isRight) {
                            optionStyle =
                              'bg-emerald-50 border-emerald-300 text-emerald-950 font-medium';
                          } else if (isPicked && !isRight) {
                            optionStyle =
                              'bg-rose-50 border-rose-300 text-rose-900';
                          } else {
                            optionStyle =
                              'bg-white border-slate-200 text-slate-500';
                          }
                        }

                        return (
                          <button
                            key={idx}
                            onClick={() => handleAnswerScenario(idx)}
                            className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm leading-relaxed transition-colors cursor-pointer flex items-start gap-2.5 ${optionStyle}`}
                          >
                            <span className="font-mono font-bold shrink-0 mt-0.5">
                              {String.fromCharCode(65 + idx)}.
                            </span>
                            <span className="flex-1">{opt}</span>
                          </button>
                        );
                      })}
                    </div>

                    {hasAnsweredCurrent && (
                      <div className="mt-3 p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 leading-relaxed">
                        <strong className="text-slate-900">思政解析：</strong>
                        {activeCase.ethicsScenario.analysis}
                      </div>
                    )}
                  </div>

                  {/* Personal Reflection Editor (Synced to Comprehensive Lab Report) */}
                  <div className="pt-5 border-t border-slate-200">
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                      <label
                        htmlFor="ideology-reflection-input"
                        className="text-sm font-bold text-slate-900 flex items-center gap-1.5"
                      >
                        <PenLine className="w-4 h-4 text-red-700" />
                        <span>个人课程思政研学心得（同步归档至综合实训报告）</span>
                      </label>
                      <button
                        type="button"
                        onClick={handleInsertPromptTemplate}
                        className="text-xs font-medium text-blue-700 hover:text-blue-900 transition-colors cursor-pointer"
                      >
                        填入引导句
                      </button>
                    </div>

                    <p className="text-xs text-slate-500 mb-2.5">
                      思考引导：{activeCase.reflectionGuide}
                    </p>

                    <textarea
                      id="ideology-reflection-input"
                      rows={3}
                      value={reflectionText}
                      onChange={e => setReflectionText(e.target.value)}
                      placeholder="请结合本次工业机器人安全准入、离线示教或运动学实验过程，写下你的专业感悟与工程伦理思考（不少于 15 字）..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700 transition"
                    />

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs text-slate-500 tabular-nums">
                        当前学员：{student.studentName || '未登录学员'} ({student.studentId || '未登记学号'}) · 已输入 {reflectionText.trim().length} 字
                      </span>
                      <button
                        type="button"
                        onClick={handleSaveReflection}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-700 hover:bg-red-800 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>保存思政研学记录</span>
                      </button>
                    </div>

                    {saveMessage && (
                      <div className="mt-2.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                        {saveMessage}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default IdeologicalCasesSection;
