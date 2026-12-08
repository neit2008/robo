import React, { useState, useEffect } from 'react';
import {
  X,
  Cpu,
  ShieldCheck,
  Gauge,
  Layers,
  Download,
  CheckCircle2,
  RotateCw,
  Sliders
} from 'lucide-react';
import { RobotModelKey, normalizeRobotModel } from '../types/student';

interface LRMateSpecsModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedModel?: RobotModelKey;
  onSelectModel?: (model: RobotModelKey) => void;
}

interface JointSpecItem {
  axis: string;
  range: string;
  speed: string;
  desc: string;
}

interface RobotFullSpecData {
  key: RobotModelKey;
  badgeCode: string;
  modelTitle: string;
  tagLabel: string;
  subtitle: string;
  reach: string;
  reachNote: string;
  payload: string;
  payloadNote: string;
  repeatability: string;
  repeatabilityNote: string;
  weight: string;
  weightNote: string;
  structureType: string;
  controlledAxes: string;
  maxWristSpeed: string;
  ipRating: string;
  ipDescription: string;
  internalPiping: string;
  controller: string;
  powerSupply: string;
  j3AuxLoadNote: string;
  mountingBaseNote: string;
  jointIntro: string;
  jointSpecs: JointSpecItem[];
  wristLimits: {
    j4Moment: string;
    j4Inertia: string;
    j5Moment: string;
    j5Inertia: string;
    j6Moment: string;
    j6Inertia: string;
    note: string;
  };
  installPostures: { title: string; detail: string }[];
  environmentSpecs: { label: string; value: string }[];
  exportFilename: string;
}

const ROBOT_SPECS_DB: Record<RobotModelKey, RobotFullSpecData> = {
  LR_MATE_200ID: {
    key: 'LR_MATE_200ID',
    badgeCode: '200iD',
    modelTitle: 'FANUC Robot LR Mate 200iD/4S',
    tagLabel: '实验室标配机型 · 紧凑短臂型',
    subtitle: '六轴多关节紧凑短臂型工业机器人完整设备规格与参数手册 (4kg 负载 / 550mm 臂展)',
    reach: '550',
    reachNote: '紧凑短臂，高刚性无死角',
    payload: '4',
    payloadNote: '桌面精密加工与视觉抓取',
    repeatability: '±0.013',
    repeatabilityNote: '短臂高刚度，微米级复现',
    weight: '20',
    weightNote: '超轻量化铝合金机体',
    structureType: '立柱式六轴多关节工业机械手 (Articulated 6-Axis Type)',
    controlledAxes: '6 轴 (J1, J2, J3, J4, J5, J6)',
    maxWristSpeed: 'J6 最高 1000 °/s（手腕极速翻转）',
    ipRating: 'IP67',
    ipDescription: '全机身密封防水防尘，手腕可耐切削冷却液冲洗，适应高洁净与恶劣加工工况',
    internalPiping: '内部走线设计，集成 φ4mm 气压管路 × 4 根、电磁阀驱动与 8入/8出 传感 I/O 线缆',
    controller: 'FANUC R-30iB Mate / R-30iB Plus（轻型紧凑型控制柜）',
    powerSupply: '单相 / 三相 AC 200~230V，平均功耗约 0.5 kW（最大容量 1.2 kVA）',
    j3AuxLoadNote:
      'LR Mate 200iD/4S 的 J3 上臂壳体预留 M5 螺纹安装基面，允许挂载电磁阀阀岛、传感器转接盒或视觉控制器，容许附加负载最高 12 kg（视腕部减额曲线而定）。',
    mountingBaseNote: '设备安装基座尺寸：4-M8 螺栓固定孔，节圆直径 130mm，中置定位销孔 φ6 H7',
    jointIntro:
      'LR Mate 200iD/4S 采用轻量化铝合金压铸臂身与高刚度精密谐波减速机，适合桌面级高节拍、高精度运动学与离线示教教学实验：',
    jointSpecs: [
      { axis: 'J1 轴 (底座回转)', range: '340° (±170°)', speed: '450 °/s', desc: '底座回转主轴，支持大范围圆周作业' },
      { axis: 'J2 轴 (下臂俯仰)', range: '230° (-95° ~ +135°)', speed: '380 °/s', desc: '俯仰主轴，负责垂直与径向大范围伸缩' },
      { axis: 'J3 轴 (上臂俯仰)', range: '373° (-122° ~ +251°)', speed: '520 °/s', desc: '上臂大角度后翻结构，扩展后方作业空间' },
      { axis: 'J4 轴 (腕部回转)', range: '380° (±190°)', speed: '550 °/s', desc: '腕部纵向自转轴，电机后置优化惯量配重' },
      { axis: 'J5 轴 (腕部摆动)', range: '240° (±120°)', speed: '545 °/s', desc: '腕部俯仰弯折，采用高刚性十字交叉轴承' },
      { axis: 'J6 轴 (法兰旋转)', range: '720° (±360°)', speed: '1000 °/s', desc: '末端执行器旋转轴，实现千度级超高速回转' }
    ],
    wristLimits: {
      j4Moment: '8.7 N·m',
      j4Inertia: '0.22 kg·m²',
      j5Moment: '8.7 N·m',
      j5Inertia: '0.22 kg·m²',
      j6Moment: '4.9 N·m',
      j6Inertia: '0.07 kg·m²',
      note: '在选配气动夹爪、真空吸盘或视觉相机时，除满足总质量 ≤ 4kg（标准型 200iD 为 7kg）外，偏心重心引起的静力矩与动转动惯量均须控制在以下容许极限内：'
    },
    installPostures: [
      { title: '地面正向安装 (Floor)', detail: '最常用的标准实训工作站桌面与底座基准配置。' },
      { title: '倒吊天花板安装 (Ceiling)', detail: '大幅节省产线地面占地面积，配合输送带上方抓取。' },
      { title: '壁挂垂直安装 (Wall)', detail: '侧方紧凑布局（J1 软件行程范围按壁挂规范适当缩限）。' },
      { title: '任意倾斜角安装 (Any Angle)', detail: '支持多角度倾斜布置以适配复杂立体工装夹具。' }
    ],
    environmentSpecs: [
      { label: '环境温度', value: '0°C ~ 45°C（连续运行时）' },
      { label: '环境湿度', value: '常规 75% RH 以下（无结露，短期 ≤ 95% RH）' },
      { label: '容许振动加速度', value: '≤ 4.9 m/s² (0.5 G)' },
      { label: '洁净与防护等级', value: '标配全机身 IP67 防尘防水，支持选配 ISO Class 4 洁净室涂装' }
    ],
    exportFilename: 'FANUC_LR_Mate_200iD_4S_Technical_Specs.json'
  },
  R_0IB: {
    key: 'R_0IB',
    badgeCode: 'R-0iB',
    modelTitle: 'FANUC Robot R-0iB (ARC Mate 0iB)',
    tagLabel: '实验室标配机型 · 长臂弧焊与搬运型',
    subtitle: '六轴多关节轻量化长臂型工业机器人完整设备规格与参数手册 (3kg 负载 / 1437mm 臂展)',
    reach: '1437',
    reachNote: '超长水平工作包络，覆盖大工位',
    payload: '3',
    payloadNote: '精密焊枪、激光头与轻型搬运夹具',
    repeatability: '±0.08',
    repeatabilityNote: '大臂展稳定轨迹复现精度',
    weight: '99',
    weightNote: '高刚性铸造底座（含底座架约 145kg）',
    structureType: '立柱式六轴多关节长臂弧焊与搬运机器人 (Articulated 6-Axis Long-Reach Type)',
    controlledAxes: '6 轴 (J1, J2, J3, J4, J5, J6)',
    maxWristSpeed: 'J6 最高 625 °/s（平滑连续路径控制）',
    ipRating: 'IP54',
    ipDescription: '标准机身与腕部 IP54 防尘防飞溅防护，适应弧焊烟尘、焊渣飞溅与常规实训车间环境',
    internalPiping: '中空上臂与腕部管线包通道，支持焊枪线缆、送丝软管、保护气体与专用 I/O 内部穿线防干涉',
    controller: 'FANUC R-30iB / R-30iB Mate（支持数字化焊机协同通信接口）',
    powerSupply: '三相 AC 200~230V (50/60Hz)，平均运行功耗约 1.0 kW（搭配焊机电源按工艺独立配电）',
    j3AuxLoadNote:
      'FANUC R-0iB（ARC Mate 0iB）在 J3 上臂后端提供专用送丝机安装平台，可直接搭载弧焊送丝机构或气动阀组，缩短送丝路径并显著提升连续焊缝追踪稳定性。',
    mountingBaseNote: '设备安装方式：重型地脚螺栓与铸铁底座刚性固定，支持地面正装、倒吊安装及倾斜角安装',
    jointIntro:
      'FANUC R-0iB 拥有 1437 mm 的超大水平可达半径与宽广的关节行程，非常适合复杂三维焊缝示教、大空间包络避障与长连杆运动学建模实训：',
    jointSpecs: [
      { axis: 'J1 轴 (底座回转)', range: '360° (-180° ~ +180°，选配扩展)', speed: '225 °/s', desc: '宽域底座回转轴，轻松覆盖双工位焊接变位机' },
      { axis: 'J2 轴 (下臂俯仰)', range: '250° (-100° ~ +150°)', speed: '215 °/s', desc: '长臂俯仰主轴，提供充裕的前后伸展与下探空间' },
      { axis: 'J3 轴 (上臂俯仰)', range: '455°（大角度翻转行程）', speed: '225 °/s', desc: '具备大范围后翻能力，可灵活避开大型工装夹具干涉' },
      { axis: 'J4 轴 (腕部回转)', range: '380° (±190°)', speed: '425 °/s', desc: '细长中空腕部结构，便于深入窄槽与箱体内部姿态调整' },
      { axis: 'J5 轴 (腕部摆动)', range: '280° (±140°)', speed: '425 °/s', desc: '高灵敏度腕部摆动轴，保持焊枪或末端工具恒定倾角' },
      { axis: 'J6 轴 (法兰旋转)', range: '720° (±360°)', speed: '625 °/s', desc: '支持末端工具大角度连续回转与复杂空间曲面跟踪' }
    ],
    wristLimits: {
      j4Moment: '8.9 N·m',
      j4Inertia: '0.280 kg·m²',
      j5Moment: '8.9 N·m',
      j5Inertia: '0.280 kg·m²',
      j6Moment: '3.0 N·m',
      j6Inertia: '0.035 kg·m²',
      note: 'R-0iB 腕部额定最大负载为 3 kg，安装弧焊焊枪、防碰撞传感器或轻型末端夹具时，需严格核验各轴静力矩与转动惯量不超出下表安全包络：'
    },
    installPostures: [
      { title: '地面标准安装 (Floor)', detail: '配合焊接平台或双工位变位机，适合大型工件路径示教。' },
      { title: '倒吊顶装模式 (Inverted / Ceiling)', detail: '悬吊于龙门架上方，实现 360° 无遮挡大面积焊接与搬运。' },
      { title: '倾斜角度安装 (Angle Mount)', detail: '可针对特殊产线布局进行斜置安装，扩展底部下探包络。' },
      { title: '集成管线包布置 (Dress Pack)', detail: '焊枪与气路经上臂中空通道走线，大幅降低示教中管线缠绕风险。' }
    ],
    environmentSpecs: [
      { label: '环境温度', value: '0°C ~ 45°C（连续工业运行）' },
      { label: '环境湿度', value: '常规 75% RH 以下（无结露）' },
      { label: '容许振动加速度', value: '≤ 4.9 m/s² (0.5 G)' },
      { label: '防尘防溅等级', value: '本体与腕部标配 IP54 防护，支持选配防飞溅耐高温护套' }
    ],
    exportFilename: 'FANUC_R_0iB_ARC_Mate_0iB_Technical_Specs.json'
  }
};

const LAB_DUAL_COMPARISON = [
  {
    key: 'LR_MATE_200ID' as RobotModelKey,
    model: 'FANUC LR Mate 200iD/4S (紧凑短臂型)',
    reach: '550 mm',
    payload: '4 kg',
    repeat: '±0.013 mm',
    weight: '20 kg',
    protection: 'IP67',
    j6Speed: '1000 °/s',
    focus: '精密抓取 / 视觉定位 / 高速装配'
  },
  {
    key: 'R_0IB' as RobotModelKey,
    model: 'FANUC R-0iB / ARC Mate 0iB (长臂型)',
    reach: '1437 mm',
    payload: '3 kg',
    repeat: '±0.08 mm',
    weight: '99 kg',
    protection: 'IP54',
    j6Speed: '625 °/s',
    focus: '精密弧焊 / 大包络轨迹 / 多工位协同'
  }
];

export default function LRMateSpecsModal({
  isOpen,
  onClose,
  selectedModel = 'LR_MATE_200ID',
  onSelectModel
}: LRMateSpecsModalProps) {
  const [activeModel, setActiveModel] = useState<RobotModelKey>(normalizeRobotModel(selectedModel));
  const [activeTab, setActiveTab] = useState<'overview' | 'axes' | 'payload' | 'install'>('overview');

  useEffect(() => {
    if (isOpen) {
      setActiveModel(normalizeRobotModel(selectedModel));
    }
  }, [isOpen, selectedModel]);

  if (!isOpen) return null;

  const spec = ROBOT_SPECS_DB[activeModel];

  const handleSwitchModel = (modelKey: RobotModelKey) => {
    setActiveModel(modelKey);
    if (onSelectModel) {
      onSelectModel(modelKey);
    }
  };

  const exportSpecsJSON = () => {
    const data = {
      equipmentName: spec.modelTitle,
      modelKey: spec.key,
      structureType: spec.structureType,
      controlledAxes: 6,
      payload_kg: Number(spec.payload),
      reach_mm: Number(spec.reach),
      repeatability_mm: spec.repeatability,
      robotWeight_kg: Number(spec.weight),
      protectionRating: spec.ipRating,
      controller: spec.controller,
      powerSupply: spec.powerSupply,
      axesMotionRanges: spec.jointSpecs.map(j => ({
        axis: j.axis,
        range: j.range,
        maxSpeed: j.speed
      })),
      wristMomentsAndInertia: spec.wristLimits,
      installationPostures: spec.installPostures.map(p => p.title),
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = spec.exportFilename;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden text-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex flex-col gap-4 border-b border-slate-800">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center font-black text-xs shadow-lg shrink-0 ${
                  activeModel === 'R_0IB'
                    ? 'bg-blue-500 text-white'
                    : 'bg-amber-500 text-slate-950'
                }`}
              >
                {spec.badgeCode}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-base sm:text-lg font-bold truncate">{spec.modelTitle}</h2>
                  <span className="text-[11px] font-mono text-amber-300">
                    · {spec.tagLabel}
                  </span>
                </div>
                <p className="text-xs text-slate-400 font-mono truncate">{spec.subtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={exportSpecsJSON}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-lg text-xs font-semibold flex items-center gap-1.5 transition border border-slate-700 cursor-pointer whitespace-nowrap"
                title="导出当前机型规格表为 JSON"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span>导出规格表</span>
              </button>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition cursor-pointer"
                aria-label="关闭规格手册"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Dual Robot Model Switcher Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-800">
            <span className="text-xs text-slate-400">
              实验室标配双教学机型切换（点击查看对应完整设备规格与参数手册）：
            </span>
            <div className="inline-flex items-center gap-1 p-1 bg-slate-800 rounded-lg border border-slate-700">
              <button
                type="button"
                onClick={() => handleSwitchModel('LR_MATE_200ID')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                  activeModel === 'LR_MATE_200ID'
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                LR Mate 200iD (4kg / 550mm)
              </button>
              <button
                type="button"
                onClick={() => handleSwitchModel('R_0IB')}
                className={`px-3 py-1.5 rounded-md text-xs font-bold transition cursor-pointer whitespace-nowrap ${
                  activeModel === 'R_0IB'
                    ? 'bg-blue-500 text-white shadow-xs'
                    : 'text-slate-300 hover:text-white hover:bg-slate-700'
                }`}
              >
                R-0iB (3kg / 1437mm)
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-200 bg-slate-50 px-6 gap-2 pt-2 overflow-x-auto">
          {[
            { id: 'overview', label: '核心指标与双机对比', icon: Gauge },
            { id: 'axes', label: '各轴运动范围与转速', icon: RotateCw },
            { id: 'payload', label: '腕部负载与惯量', icon: Sliders },
            { id: 'install', label: '安装与环境规格', icon: Layers }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  activeTab === tab.id
                    ? 'border-blue-600 text-blue-600 bg-white rounded-t-lg'
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-xs text-slate-600">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Highlight KPI cards */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
                  <div className="text-[11px] text-amber-800 font-bold mb-1">可达半径 (Reach)</div>
                  <div className="text-2xl font-black text-amber-950 font-mono tabular-nums">
                    {spec.reach} <span className="text-xs font-normal">mm</span>
                  </div>
                  <div className="text-[10px] text-amber-700 mt-1">{spec.reachNote}</div>
                </div>

                <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200">
                  <div className="text-[11px] text-blue-800 font-bold mb-1">额定负载 (Payload)</div>
                  <div className="text-2xl font-black text-blue-950 font-mono tabular-nums">
                    {spec.payload} <span className="text-xs font-normal">kg</span>
                  </div>
                  <div className="text-[10px] text-blue-700 mt-1">{spec.payloadNote}</div>
                </div>

                <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
                  <div className="text-[11px] text-emerald-800 font-bold mb-1">重复定位精度</div>
                  <div className="text-2xl font-black text-emerald-950 font-mono tabular-nums">
                    {spec.repeatability} <span className="text-xs font-normal">mm</span>
                  </div>
                  <div className="text-[10px] text-emerald-700 mt-1">{spec.repeatabilityNote}</div>
                </div>

                <div className="p-4 rounded-xl bg-slate-100 border border-slate-200">
                  <div className="text-[11px] text-slate-700 font-bold mb-1">本体自重 (Weight)</div>
                  <div className="text-2xl font-black text-slate-900 font-mono tabular-nums">
                    {spec.weight} <span className="text-xs font-normal">kg</span>
                  </div>
                  <div className="text-[10px] text-slate-600 mt-1">{spec.weightNote}</div>
                </div>
              </div>

              {/* Comprehensive Key Specs Table */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="bg-slate-100 px-4 py-2.5 font-bold text-slate-800 text-xs border-b border-slate-200 flex items-center justify-between">
                  <span>{spec.modelTitle} 综合技术参数清单 (FANUC 官方标准)</span>
                  <span className="font-mono text-[10px] text-slate-500">ISO 9283 标准测试</span>
                </div>
                <div className="divide-y divide-slate-100 text-[11px]">
                  <div className="grid grid-cols-3 p-3 bg-slate-50/50">
                    <span className="font-semibold text-slate-700">机构结构形式</span>
                    <span className="col-span-2 text-slate-800">{spec.structureType}</span>
                  </div>
                  <div className="grid grid-cols-3 p-3">
                    <span className="font-semibold text-slate-700">控制轴数</span>
                    <span className="col-span-2 text-slate-800 font-mono font-bold">{spec.controlledAxes}</span>
                  </div>
                  <div className="grid grid-cols-3 p-3 bg-slate-50/50">
                    <span className="font-semibold text-slate-700">手腕末端最大速度</span>
                    <span className="col-span-2 text-slate-800 font-mono">{spec.maxWristSpeed}</span>
                  </div>
                  <div className="grid grid-cols-3 p-3">
                    <span className="font-semibold text-slate-700">机体防尘防水等级</span>
                    <span className="col-span-2 text-slate-800">
                      <strong className="font-mono text-emerald-700 mr-2">{spec.ipRating}</strong>
                      {spec.ipDescription}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 p-3 bg-slate-50/50">
                    <span className="font-semibold text-slate-700">电气与气动内置管线</span>
                    <span className="col-span-2 text-slate-800">{spec.internalPiping}</span>
                  </div>
                  <div className="grid grid-cols-3 p-3">
                    <span className="font-semibold text-slate-700">适配机器人控制柜</span>
                    <span className="col-span-2 text-slate-800">{spec.controller}</span>
                  </div>
                  <div className="grid grid-cols-3 p-3 bg-slate-50/50">
                    <span className="font-semibold text-slate-700">供电电源与功耗</span>
                    <span className="col-span-2 text-slate-800 font-mono">{spec.powerSupply}</span>
                  </div>
                </div>
              </div>

              {/* Dual Lab Standard Models Comparison */}
              <div>
                <h4 className="font-bold text-slate-800 mb-2.5 text-xs flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-blue-600" />
                  实验室两款标配教学机型（LR Mate 200iD vs R-0iB）横向参数对比
                </h4>
                <div className="border border-slate-200 rounded-xl overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead>
                      <tr className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                        <th className="p-2.5">标配机型</th>
                        <th className="p-2.5">工作半径</th>
                        <th className="p-2.5">额定负载</th>
                        <th className="p-2.5">重复定位精度</th>
                        <th className="p-2.5">本体自重</th>
                        <th className="p-2.5">防护等级</th>
                        <th className="p-2.5">典型实训工艺</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {LAB_DUAL_COMPARISON.map((row) => {
                        const isSelected = row.key === activeModel;
                        return (
                          <tr
                            key={row.key}
                            onClick={() => handleSwitchModel(row.key)}
                            className={`cursor-pointer transition-colors ${
                              isSelected ? 'bg-blue-50/70 font-semibold text-slate-900' : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="p-2.5 whitespace-nowrap">
                              {row.model}
                              {isSelected && (
                                <span className="ml-1.5 text-[10px] text-blue-700 font-bold">（当前查看）</span>
                              )}
                            </td>
                            <td className="p-2.5 font-mono tabular-nums">{row.reach}</td>
                            <td className="p-2.5 font-mono tabular-nums text-blue-700">{row.payload}</td>
                            <td className="p-2.5 font-mono tabular-nums text-emerald-700">{row.repeat}</td>
                            <td className="p-2.5 font-mono tabular-nums">{row.weight}</td>
                            <td className="p-2.5 font-mono">{row.protection}</td>
                            <td className="p-2.5 text-slate-600">{row.focus}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'axes' && (
            <div className="space-y-4">
              <p className="text-slate-600 text-xs leading-relaxed">
                {spec.jointIntro}
              </p>

              <div className="grid gap-3">
                {spec.jointSpecs.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 hover:border-blue-300 transition-colors"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 font-mono font-bold flex items-center justify-center text-xs">
                          J{idx + 1}
                        </span>
                        <span className="font-bold text-slate-800 text-xs">{item.axis}</span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3 font-mono text-xs tabular-nums">
                        <span className="text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                          活动范围: <strong className="text-blue-700">{item.range}</strong>
                        </span>
                        <span className="text-amber-800 bg-amber-50 px-2 py-0.5 rounded border border-amber-200 font-bold">
                          最高速度: {item.speed}
                        </span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-500 pl-8">{item.desc}</p>
                  </div>
                ))}
              </div>

              <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <div className="text-[11px] text-blue-900 leading-relaxed">
                  <strong>教学实验注意事项：</strong>在示教器 (iPendant) 中进行 J1~J6 关节轴手动 JOG 示教时，请留意软件限位（Over-travel）保护；切换 R-0iB 长臂型工位时尤其需关注大工作半径（1437mm）下的周边安全围栏与变位机防干涉距离。
                </div>
              </div>
            </div>
          )}

          {activeTab === 'payload' && (
            <div className="space-y-5">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200">
                <h4 className="font-bold text-slate-800 mb-2 text-xs">
                  {spec.modelTitle} 腕部容许负荷力矩与惯性力矩
                </h4>
                <p className="text-slate-500 text-[11px] mb-4 leading-relaxed">
                  {spec.wristLimits.note}
                </p>

                <div className="grid md:grid-cols-3 gap-3">
                  <div className="bg-white p-3.5 rounded-lg border border-slate-200">
                    <span className="text-[11px] text-slate-500 font-bold">J4 轴 (腕回转)</span>
                    <div className="mt-1 font-mono tabular-nums text-base font-bold text-slate-900">
                      {spec.wristLimits.j4Moment}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
                      容许惯量: {spec.wristLimits.j4Inertia}
                    </div>
                  </div>
                  <div className="bg-white p-3.5 rounded-lg border border-slate-200">
                    <span className="text-[11px] text-slate-500 font-bold">J5 轴 (腕俯仰)</span>
                    <div className="mt-1 font-mono tabular-nums text-base font-bold text-slate-900">
                      {spec.wristLimits.j5Moment}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
                      容许惯量: {spec.wristLimits.j5Inertia}
                    </div>
                  </div>
                  <div className="bg-white p-3.5 rounded-lg border border-slate-200">
                    <span className="text-[11px] text-slate-500 font-bold">J6 轴 (法兰旋转)</span>
                    <div className="mt-1 font-mono tabular-nums text-base font-bold text-slate-900">
                      {spec.wristLimits.j6Moment}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
                      容许惯量: {spec.wristLimits.j6Inertia}
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-amber-50/70 border border-amber-200 rounded-xl space-y-2">
                <h4 className="font-bold text-amber-900 text-xs">J3 上臂附加负载与工装扩展能力</h4>
                <p className="text-[11px] text-amber-900/90 leading-relaxed">
                  {spec.j3AuxLoadNote}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'install' && (
            <div className="space-y-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <h4 className="font-bold text-slate-800 mb-2.5 text-xs flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-blue-600" />
                    多角度安装方式与工位适配
                  </h4>
                  <ul className="space-y-2 text-[11px] text-slate-600">
                    {spec.installPostures.map((posture, idx) => (
                      <li key={idx} className="leading-relaxed">
                        <strong className="text-slate-800">{posture.title}：</strong>
                        {posture.detail}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <h4 className="font-bold text-slate-800 mb-2.5 text-xs flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                    工作环境与防护规范
                  </h4>
                  <ul className="space-y-2 text-[11px] text-slate-600">
                    {spec.environmentSpecs.map((env, idx) => (
                      <li key={idx} className="leading-relaxed">
                        <strong className="text-slate-800">{env.label}：</strong>
                        {env.value}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="p-3 bg-slate-100 rounded-xl text-[11px] text-slate-600 flex flex-wrap items-center justify-between gap-2">
                <span>{spec.mountingBaseNote}</span>
                <span className="font-mono text-[10px] text-slate-500 font-bold">
                  FANUC Corporation 标准参数参考
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-100 px-6 py-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="text-[11px] text-slate-600">
            当前参数字典：<strong className="text-slate-900">{spec.modelTitle}</strong> · 支持在上方随时切换 R-0iB 与 LR Mate 200iD
          </div>
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
          >
            关闭返回
          </button>
        </div>
      </div>
    </div>
  );
}
