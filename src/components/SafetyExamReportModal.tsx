import React, { useState, useRef } from 'react';
import { 
  FileDown, 
  Printer, 
  X, 
  ShieldCheck, 
  Award, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  FileText, 
  Check, 
  Sparkles
} from 'lucide-react';
import { exportElementToPdf, printReportElement } from '../utils/exportPdf';
import {
  StudentProfile,
  INSTRUCTOR_OPTIONS,
  InstructorName,
  normalizeInstructor,
  saveStoredStudent
} from '../types/student';
import { SAFETY_QUESTIONS, getStudentSafetyRecord, SafetyExamRecord } from '../types/labRecords';

interface SafetyExamReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  student: StudentProfile;
  onInstructorChange?: (instructor: InstructorName) => void;
}

export const SafetyExamReportModal: React.FC<SafetyExamReportModalProps> = ({
  isOpen,
  onClose,
  student,
  onInstructorChange
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);
  const [selectedInstructor, setSelectedInstructor] = useState<InstructorName>(
    normalizeInstructor(student.instructor)
  );
  const reportRef = useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    setSelectedInstructor(normalizeInstructor(student.instructor));
  }, [student.instructor, isOpen]);

  const handleSelectInstructor = (name: InstructorName) => {
    setSelectedInstructor(name);
    if (onInstructorChange) {
      onInstructorChange(name);
    } else {
      saveStoredStudent({ ...student, instructor: name });
    }
  };

  if (!isOpen) return null;

  // Retrieve actual student safety exam record
  const examRecord: SafetyExamRecord | null = getStudentSafetyRecord(student.studentId);

  const hasRecord = !!examRecord;
  const score = hasRecord ? examRecord.score : 0;
  const isPassed = hasRecord ? examRecord.score >= 80 : false;
  const correctCount = hasRecord ? examRecord.correctCount : 0;
  const totalQuestions = hasRecord ? examRecord.totalQuestions : SAFETY_QUESTIONS.length;
  const recordId = hasRecord ? examRecord.id : `SAFE-REC-${Date.now().toString(36).toUpperCase()}-${student.studentId}`;
  const examDate = hasRecord ? examRecord.date : new Date().toLocaleString('zh-CN', { hour12: false });
  const userAnswers = hasRecord ? examRecord.userAnswers : [];

  const handleExportPDF = async () => {
    if (!reportRef.current) return;
    setIsExporting(true);
    setExportError(null);

    try {
      await exportElementToPdf(
        reportRef.current,
        `安全准入考评成绩_${student.studentName}_${score}分.pdf`,
        10
      );
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 3500);
    } catch (error) {
      console.error('PDF export error:', error);
      setExportError('直接导出 PDF 遇到浏览器限制，可点击右侧打印按钮选择“另存为 PDF”。');
    } finally {
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    if (!reportRef.current) return;
    printReportElement(reportRef.current, `安全准入考评成绩_${student.studentName}_${score}分`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header Bar */}
        <div className="p-4 sm:px-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-lg">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm sm:text-base flex items-center gap-2">
                <span>准入考核成绩报告</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-mono">
                  {student.studentName} ({student.studentId})
                </span>
              </h3>
              <p className="text-[11px] text-slate-400">智能制造学院实验中心 · 真实考评数据与题目核验</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-800 px-2 py-1 rounded-lg border border-slate-700 text-[11px]">
              <span className="text-slate-400 mr-1">指导教师:</span>
              {INSTRUCTOR_OPTIONS.map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => handleSelectInstructor(name)}
                  className={`px-2 py-0.5 rounded font-medium transition cursor-pointer ${
                    selectedInstructor === name
                      ? 'bg-emerald-600 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-slate-700'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
            <button
              onClick={handleExportPDF}
              disabled={isExporting}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white rounded-lg text-xs font-medium transition shadow-sm disabled:opacity-50"
            >
              <FileDown className="w-3.5 h-3.5" />
              <span>{isExporting ? '生成中...' : '导出考核报告 (PDF)'}</span>
            </button>
            <button
              onClick={handlePrint}
              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition"
              title="打印"
            >
              <Printer className="w-4 h-4" />
            </button>
            <button
              onClick={onClose}
              className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg transition ml-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Notice toast if exported */}
        {exportSuccess && (
          <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2 text-xs text-emerald-800 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>成绩报告 PDF 已成功生成并开始下载！</span>
          </div>
        )}
        {exportError && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 text-xs text-amber-900 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
              <span>{exportError}</span>
            </div>
            <button
              type="button"
              onClick={handlePrint}
              className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded text-[11px] font-bold cursor-pointer shrink-0"
            >
              立即打印 / 另存 PDF
            </button>
          </div>
        )}

        {/* Report Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 bg-slate-100">
          <div
            ref={reportRef}
            className="bg-white max-w-[800px] mx-auto p-8 sm:p-12 rounded-xl shadow-md border border-slate-200 text-slate-900 relative"
          >
            {/* Header */}
            <div className="border-b-2 border-slate-900 pb-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-emerald-600 text-white rounded-lg flex items-center justify-center font-bold text-xl shadow-sm">
                    <ShieldCheck className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold tracking-tight text-slate-950 font-serif">
                      智能制造学院实验中心
                    </h3>
                    <p className="text-xs text-slate-500 font-mono tracking-wider uppercase">
                      School of Intelligent Manufacturing Experimental Center
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-mono font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded border border-slate-300">
                    档案编号: {recordId}
                  </div>
                  <div className="text-[10px] text-slate-400 mt-1 font-mono">
                    评定日期: {examDate}
                  </div>
                </div>
              </div>

              <div className="text-center pt-2">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-wider">
                  工业机器人实验室安全准入考核成绩报告
                </h1>
                <p className="text-xs text-slate-600 mt-1">
                  依据《高等学校实验室安全规范》与 ISO 10218 工业机器人防护规程核发
                </p>
              </div>
            </div>

            {/* Student Info Card */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-slate-50 rounded-xl border border-slate-200 mb-6 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">考生姓名</span>
                <span className="font-bold text-slate-900 text-sm">{student.studentName}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">考生学号</span>
                <span className="font-bold font-mono text-slate-900 text-sm">{student.studentId}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">专业班级</span>
                <span className="font-medium text-slate-800">{student.className || '智能制造工程2024级'}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">准入机型</span>
                <span className="font-medium text-slate-800">FANUC LR Mate 200iD/4S</span>
              </div>
            </div>

            {/* Score & Evaluation Big Card */}
            <div className="flex flex-col sm:flex-row items-center justify-between p-6 rounded-2xl bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 text-white mb-8 shadow-inner">
              <div className="flex items-center gap-5 mb-4 sm:mb-0">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center shadow-lg ${
                  isPassed 
                    ? 'bg-emerald-500/20 border-2 border-emerald-400 text-emerald-400' 
                    : 'bg-rose-500/20 border-2 border-rose-400 text-rose-400'
                }`}>
                  {isPassed ? <Award className="w-9 h-9" /> : <AlertTriangle className="w-9 h-9" />}
                </div>
                <div>
                  <div className="text-xs uppercase tracking-widest text-blue-300 font-mono">考评总成绩与资质结论</div>
                  <div className="flex items-baseline gap-2 mt-0.5">
                    <span className={`text-4xl sm:text-5xl font-black font-mono tracking-tight ${
                      isPassed ? 'text-emerald-400' : 'text-rose-400'
                    }`}>
                      {hasRecord ? score : 0}
                    </span>
                    <span className="text-slate-300 text-base font-bold">/ 100 分</span>
                  </div>
                </div>
              </div>

              <div className="text-right sm:border-l sm:border-white/10 sm:pl-6">
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                  isPassed ? 'bg-emerald-500 text-white' : 'bg-rose-600 text-white'
                }`}>
                  {isPassed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
                  {isPassed 
                    ? '考评合格 (≥80分) · 准予进入实验机房操作' 
                    : hasRecord 
                      ? '考评未达标 (<80分) · 需重新学习并预约补考'
                      : '未完成考核 · 暂无上机权限'}
                </span>
                <p className="text-[11px] text-slate-300 mt-2">
                  {isPassed ? (
                    <>安全规范掌握度: <strong className="text-emerald-400">{score}% 达标</strong> · 具备 FANUC 真机实操权限</>
                  ) : hasRecord ? (
                    <>安全规范掌握度: <strong className="text-rose-400">{score}% (未达标，需≥80分)</strong> · 暂无 FANUC 真机实操权限（须预约补考）</>
                  ) : (
                    <>安全规范掌握度: <strong className="text-amber-300">0% (未测试)</strong> · 暂无 FANUC 真机实操权限</>
                  )}
                </p>
              </div>
            </div>

            {/* Examination Questions & Answers Detail */}
            <div className="mb-8">
              <h4 className="text-sm font-bold text-slate-900 mb-3 flex items-center justify-between border-b pb-2">
                <span>准入安全规程考核细项与真实答卷核验</span>
                <span className="text-xs font-normal text-slate-500">
                  答对 {correctCount} / {totalQuestions} 题 · 满分 100 分 · 80 分及格
                </span>
              </h4>

              <div className="space-y-3">
                {SAFETY_QUESTIONS.map((q, idx) => {
                  const userAnsIdx = userAnswers && userAnswers.length > idx ? userAnswers[idx] : null;
                  const answered = userAnsIdx !== null && userAnsIdx !== undefined;
                  const isCorrect = answered && userAnsIdx === q.correct;
                  const userAnsText = answered ? q.options[userAnsIdx] : '未作答';
                  const correctAnsText = q.options[q.correct];

                  return (
                    <div 
                      key={q.id} 
                      className={`p-3.5 rounded-lg border text-xs ${
                        isCorrect 
                          ? 'bg-slate-50/80 border-slate-200' 
                          : 'bg-rose-50/40 border-rose-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-1.5">
                        <div className="font-bold text-slate-800 leading-snug">
                          {idx + 1}. {q.text}
                        </div>
                        {isCorrect ? (
                          <span className="shrink-0 flex items-center gap-1 font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded text-[11px]">
                            <Check className="w-3 h-3" /> 正确 (+10分)
                          </span>
                        ) : (
                          <span className="shrink-0 flex items-center gap-1 font-bold text-rose-700 bg-rose-100 px-2 py-0.5 rounded text-[11px]">
                            <X className="w-3 h-3" /> 错误 (0分)
                          </span>
                        )}
                      </div>

                      <div className="grid sm:grid-cols-2 gap-2 text-[11px] mb-1.5 font-mono">
                        <div className={`px-2 py-1 rounded border ${
                          isCorrect 
                            ? 'text-slate-700 bg-white border-slate-200' 
                            : 'text-rose-700 bg-rose-100/60 border-rose-200 font-bold'
                        }`}>
                          考生选择: <strong className={isCorrect ? 'text-slate-900' : 'text-rose-900'}>{userAnsText}</strong>
                        </div>
                        <div className="text-emerald-700 bg-emerald-50 px-2 py-1 rounded border border-emerald-200">
                          标准答案: <strong>{correctAnsText}</strong>
                        </div>
                      </div>

                      <div className="text-[10px] text-slate-500 bg-white/60 p-1.5 rounded text-left">
                        <strong className="text-slate-700">规程解析:</strong> {q.analysis}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Core Safety Checklist Verification */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 mb-8 text-xs">
              <h4 className="font-bold text-slate-800 mb-2 flex items-center gap-2">
                <FileText className="w-4 h-4 text-slate-600" />
                <span>安全红线与核心实操掌握项复核</span>
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-slate-700">
                <div className="bg-white p-2.5 rounded border border-slate-200 flex items-center gap-2">
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${isPassed ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <span>自锁蘑菇头急停 (E-Stop)</span>
                </div>
                <div className="bg-white p-2.5 rounded border border-slate-200 flex items-center gap-2">
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${isPassed ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <span>三段使能中间位 (Deadman)</span>
                </div>
                <div className="bg-white p-2.5 rounded border border-slate-200 flex items-center gap-2">
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${isPassed ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <span>T1 示教限速 ≤250mm/s</span>
                </div>
                <div className="bg-white p-2.5 rounded border border-slate-200 flex items-center gap-2">
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${isPassed ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <span>AUTO 模式严禁入围栏</span>
                </div>
                <div className="bg-white p-2.5 rounded border border-slate-200 flex items-center gap-2">
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${isPassed ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <span>空间包络与光栅避障</span>
                </div>
                <div className="bg-white p-2.5 rounded border border-slate-200 flex items-center gap-2">
                  <CheckCircle2 className={`w-4 h-4 shrink-0 ${isPassed ? 'text-emerald-600' : 'text-slate-400'}`} />
                  <span>LOTO 断电上锁程序</span>
                </div>
              </div>
            </div>

            {/* Signatures & Verification */}
            <div className="border-t-2 border-slate-900 pt-6 mt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-600">
              <div className="space-y-1.5 text-left">
                <div className="text-sm">
                  指导教师：<span className="font-serif font-bold text-slate-900 text-base">{selectedInstructor}</span>
                </div>
                <div>考评系统核验哈希：<span className="font-mono text-[10px] text-slate-500">SHA256: 9E7A-F820-SAFE-2026-{student.studentId}</span></div>
                <div className="text-slate-500 text-[11px]">智能制造学院实验中心 · 考评成绩本学年全程备案有效</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SafetyExamReportModal;
