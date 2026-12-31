import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Award,
  Printer,
  Download,
  CheckCircle2,
  AlertTriangle,
  Search,
  BookOpen,
  ShieldCheck,
  XCircle,
  FileText,
  RotateCw,
  Building2,
  HelpCircle
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function MarksMemoView() {
  const { student } = useAuth();
  const [summary, setSummary] = useState(null);
  const [selectedSem, setSelectedSem] = useState(1);
  const [currentMemo, setCurrentMemo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [memoLoading, setMemoLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchSummary = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getAcademicSummary();
      setSummary(data);
      if (data && data.semesters && data.semesters.length > 0) {
        const latestSem = data.semesters[data.semesters.length - 1].semester_number || 1;
        setSelectedSem(latestSem);
        await fetchSemesterMemo(latestSem);
      }
    } catch (err) {
      console.error('Failed to load academic summary:', err);
      setError(err.message || 'Failed to load marks summary.');
    } finally {
      setLoading(false);
    }
  };

  const fetchSemesterMemo = async (semNum) => {
    try {
      setMemoLoading(true);
      const data = await api.getSemesterMemo(semNum);
      setCurrentMemo(data);
    } catch (err) {
      console.error(`Failed to load Semester ${semNum} memo:`, err);
    } finally {
      setMemoLoading(false);
    }
  };

  useEffect(() => {
    if (student) {
      fetchSummary();
    }
  }, [student?.id]);

  const handleSelectSem = async (semNum) => {
    setSelectedSem(semNum);
    fetchSemesterMemo(semNum);
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Generating Official Marks Memorandum...
          </p>
        </div>
      </div>
    );
  }

  const activeBacklogs = summary?.activeBacklogs || 0;
  const isEligible = summary?.isPlacementEligible;
  const hasAcademicData = summary?.hasAcademicData !== false && Boolean(summary?.semesters && summary.semesters.length > 0);

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16 print:p-0 print:m-0 print:max-w-full">
      {/* Top Controls (Hidden on Print) */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-black text-slate-900 flex items-center gap-2.5">
            <GraduationCap className="w-7 h-7 text-brand-600" />
            Marks Memo & Grade Card Portal
          </h1>
          <p className="text-sm text-slate-600 mt-0.5">
            Official semester-wise grade transcripts, credit calculations, and placement academic eligibility.
          </p>
        </div>

        {hasAcademicData && (
          <div className="flex items-center gap-2.5 w-full sm:w-auto">
            <a
              href={currentMemo?.officialPdfUrl || `/api/academics/memo-pdf/${encodeURIComponent(currentMemo?.student?.rollNumber || summary?.studentIdNumber || student?.student_id_number || '')}/${encodeURIComponent(currentMemo?.student?.semesterCode || currentMemo?.student?.semesterNumber || selectedSem)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-lg shadow-sm transition-all"
            >
              <Download className="w-4 h-4" />
              Official Memo PDF
            </a>

            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-black text-white text-xs font-bold rounded-lg shadow-sm transition-all"
            >
              <Printer className="w-4 h-4" />
              Print / Save
            </button>
          </div>
        )}
      </div>

      {!hasAcademicData ? (
        <div className="bg-amber-50 border-2 border-amber-200/80 rounded-2xl p-8 text-center max-w-2xl mx-auto my-8 space-y-4 shadow-sm print:hidden">
          <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center mx-auto shadow-inner">
            <AlertTriangle className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900">Academic Records Unavailable</h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-lg mx-auto">
              Student ID not found in imported JNTUK results. You can continue your profile, but academic results are unavailable until valid result data is imported.
            </p>
          </div>
          <div className="inline-flex items-center gap-3 px-4 py-2 bg-white rounded-xl border border-amber-200 text-xs font-mono text-slate-700 shadow-xs">
            <span>Roll Number: <strong className="text-slate-900">{student?.student_id_number || '—'}</strong></span>
            <span>•</span>
            <span>Department: <strong className="text-brand-600">{student?.department || student?.department_name || 'Engineering'}</strong></span>
          </div>
        </div>
      ) : (
        <>

      {/* Academic Highlights Dashboard Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 print:hidden">
        {/* Cumulative GPA */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Cumulative CGPA</p>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-2xl font-black text-brand-600">{summary?.cgpa?.toFixed(2) || '0.00'}</span>
            <span className="text-xs font-bold text-slate-400">/ 10.0</span>
          </div>
          <p className="text-[11px] font-medium text-slate-600 mt-1 line-clamp-1">
            {summary?.classification || 'First Class'}
          </p>
        </div>

        {/* Total Credits */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Credits Earned</p>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-2xl font-black text-emerald-600">{summary?.totalCreditsEarned || 0}</span>
            <span className="text-xs font-bold text-slate-400">/ {summary?.totalCreditsRegistered || 0}</span>
          </div>
          <p className="text-[11px] font-medium text-slate-600 mt-1">
            {summary?.totalSemestersCompleted || 0} Semesters Completed
          </p>
        </div>

        {/* Backlogs */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Active Backlogs</p>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className={`text-2xl font-black ${activeBacklogs > 0 ? 'text-rose-600' : 'text-slate-800'}`}>
              {activeBacklogs}
            </span>
            <span className="text-xs font-medium text-slate-500">
              {activeBacklogs === 0 ? 'Clear Record' : 'Pending Subject'}
            </span>
          </div>
          <p className={`text-[11px] font-bold mt-1 ${activeBacklogs > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
            {activeBacklogs === 0 ? '✓ Zero Academic Arrears' : '⚠ Action Required'}
          </p>
        </div>

        {/* Placement Eligibility */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Placement Status</p>
          <div className="flex items-center gap-2 mt-1.5">
            {isEligible ? (
              <ShieldCheck className="w-6 h-6 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-6 h-6 text-amber-500 shrink-0" />
            )}
            <span className={`text-sm font-black ${isEligible ? 'text-emerald-700' : 'text-amber-700'}`}>
              {isEligible ? 'Drive Eligible' : 'Criteria Pending'}
            </span>
          </div>
          <p className="text-[11px] font-medium text-slate-600 mt-1 line-clamp-1">
            {isEligible ? 'Meets CGPA (≥6.5) & 0 Backlogs' : 'Clear backlogs to apply'}
          </p>
        </div>
      </div>

      {/* Semester Navigation Bar (Hidden on Print) */}
      <div className="bg-white border border-slate-200 rounded-xl p-2.5 shadow-sm flex items-center gap-1.5 overflow-x-auto print:hidden">
        <span className="text-[11px] font-black uppercase tracking-wider text-slate-400 px-2.5">
          Semesters:
        </span>
        {summary?.semesters?.map((sem) => {
          const isSelected = selectedSem === sem.semester_number || selectedSem === sem.semester_code;
          const hasBacklog = sem.failedCount > 0;
          const semLabel = sem.semester_code ? `Sem ${sem.semester_code}` : `Semester ${sem.semester_number}`;
          return (
            <button
              key={sem.semester_code || sem.semester_number}
              onClick={() => handleSelectSem(sem.semester_number, sem.semester_code)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 whitespace-nowrap ${
                isSelected
                  ? 'bg-brand-600 text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span>{semLabel}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                  isSelected
                    ? 'bg-brand-700 text-white'
                    : hasBacklog
                    ? 'bg-rose-100 text-rose-700'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                SGPA {sem.sgpa?.toFixed(2) || '0.00'}
              </span>
              {hasBacklog && (
                <span className="w-2 h-2 rounded-full bg-rose-500" title="Active Backlog in this semester"></span>
              )}
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* PRINTABLE OFFICIAL GRADE CARD / MARKS MEMORANDUM CONTAINER               */}
      {/* ========================================================================= */}
      <div className="bg-white border-2 border-slate-300 rounded-2xl p-6 sm:p-10 shadow-md relative overflow-hidden print:border-none print:shadow-none print:p-2">
        {/* Watermark for Authentic Certificate Feel */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-[0.03] select-none">
          <Building2 className="w-[450px] h-[450px] text-slate-900" />
        </div>

        {/* Institution Header */}
        <div className="border-b-2 border-slate-900 pb-6 text-center space-y-1.5 relative">
          <div className="flex items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-brand-700 to-indigo-600 flex items-center justify-center text-white font-black text-xl shadow-md">
              C2C
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 uppercase">
                {currentMemo?.institution?.name || 'CAMPUS2CAREER INSTITUTE OF TECHNOLOGY & SCIENCE'}
              </h2>
              <p className="text-[11px] font-semibold text-slate-500 tracking-wide">
                {currentMemo?.institution?.accreditation || 'Affiliated to State Technological University • Autonomous • NAAC A++'}
              </p>
            </div>
          </div>
          <div className="pt-2">
            <span className="inline-block bg-slate-900 text-white text-[11px] font-extrabold uppercase px-3 py-1 rounded tracking-widest">
              {currentMemo?.institution?.title || 'GRADE CARD / MARKS MEMORANDUM'}
            </span>
          </div>
        </div>

        {/* Student Identification Meta Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-b border-slate-200 text-xs">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase">Student Name</p>
            <p className="font-extrabold text-slate-900 text-sm mt-0.5">
              {currentMemo?.student?.fullName || summary?.fullName || 'Student'}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase">Roll / Hall Ticket No.</p>
            <p className="font-mono font-extrabold text-brand-600 text-sm mt-0.5">
              {currentMemo?.student?.rollNumber || summary?.studentIdNumber || 'HTNO'}
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase">Branch / Department</p>
            <p className="font-extrabold text-slate-800 mt-0.5">
              {currentMemo?.student?.departmentName} ({currentMemo?.student?.departmentCode})
            </p>
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase">Examination Session</p>
            <p className="font-bold text-slate-800 mt-0.5">
              Sem {selectedSem} • {currentMemo?.student?.examSession || 'Nov/Dec'} ({currentMemo?.student?.academicYear || '2024-2025'})
            </p>
          </div>
        </div>

        {/* Subjects & Marks Detailed Table */}
        <div className="mt-6 overflow-x-auto">
          {memoLoading ? (
            <div className="py-12 text-center text-xs font-bold text-slate-400 animate-pulse">
              Loading Semester {selectedSem} marks...
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 border-y-2 border-slate-800 text-slate-900 font-extrabold text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3">Sub Code</th>
                  <th className="py-2.5 px-3">Subject Title</th>
                  <th className="py-2.5 px-2 text-center">Type</th>
                  <th className="py-2.5 px-2 text-center">Int (30)</th>
                  <th className="py-2.5 px-2 text-center">Ext (70)</th>
                  <th className="py-2.5 px-2 text-center">Total (100)</th>
                  <th className="py-2.5 px-2 text-center">Grade</th>
                  <th className="py-2.5 px-2 text-center">Grade Pt</th>
                  <th className="py-2.5 px-2 text-center">Credits</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 font-medium text-slate-700">
                {currentMemo?.subjects?.map((sub, idx) => {
                  const isFail = sub.status !== 'PASS';
                  return (
                    <tr
                      key={idx}
                      className={isFail ? 'bg-rose-50/60 font-semibold' : 'hover:bg-slate-50'}
                    >
                      <td className="py-3 px-3 font-mono font-bold text-slate-800">{sub.subject_code}</td>
                      <td className="py-3 px-3 font-semibold text-slate-900">{sub.subject_name}</td>
                      <td className="py-3 px-2 text-center text-[10px] text-slate-500 font-semibold uppercase">
                        {sub.subject_type}
                      </td>
                      <td className="py-3 px-2 text-center font-mono">{sub.internal_marks}</td>
                      <td className="py-3 px-2 text-center font-mono">{sub.external_marks}</td>
                      <td className="py-3 px-2 text-center font-mono font-bold text-slate-900">{sub.total_marks}</td>
                      <td className="py-3 px-2 text-center">
                        <span
                          className={`inline-block px-2 py-0.5 rounded font-black text-[11px] ${
                            isFail
                              ? 'bg-rose-600 text-white'
                              : sub.grade === 'O'
                              ? 'bg-amber-100 text-amber-800'
                              : sub.grade.startsWith('A')
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-sky-100 text-sky-800'
                          }`}
                        >
                          {sub.grade}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-center font-mono font-bold">{sub.grade_point}</td>
                      <td className="py-3 px-2 text-center font-mono font-semibold">{sub.credits}</td>
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-extrabold ${
                            isFail ? 'text-rose-600' : 'text-emerald-600'
                          }`}
                        >
                          {isFail ? (
                            <>
                              <XCircle className="w-3.5 h-3.5" />
                              FAIL
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              PASS
                            </>
                          )}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Semester Performance Footer Breakdown */}
        <div className="mt-6 border-t-2 border-slate-900 pt-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
          <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Marks Secured</p>
            <p className="font-extrabold text-slate-900 text-base mt-0.5">
              {currentMemo?.results?.totalMarksSecured || 0}{' '}
              <span className="text-xs text-slate-400 font-normal">/ {currentMemo?.results?.maxMarks || 0}</span>
            </p>
            <p className="text-[10px] font-semibold text-slate-500 mt-0.5">
              Aggregate: {currentMemo?.results?.percentage || '0%'}
            </p>
          </div>

          <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Credits in Semester</p>
            <p className="font-extrabold text-slate-900 text-base mt-0.5">
              {currentMemo?.results?.creditsEarned || 0}{' '}
              <span className="text-xs text-slate-400 font-normal">
                / {currentMemo?.results?.creditsRegistered || 0} Earned
              </span>
            </p>
            <p className="text-[10px] font-semibold text-slate-500 mt-0.5">
              Completed: {currentMemo?.results?.creditsRegistered > 0 ? `${Math.round((currentMemo.results.creditsEarned / currentMemo.results.creditsRegistered) * 100)}%` : '100%'}
            </p>
          </div>

          <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Semester SGPA</p>
            <p className="font-black text-brand-600 text-base mt-0.5">
              {currentMemo?.results?.sgpa?.toFixed(2) || '0.00'}
            </p>
            <p className="text-[10px] font-semibold text-slate-500 mt-0.5">
              Cumulative CGPA: <span className="font-bold text-slate-800">{summary?.cgpa?.toFixed(2)}</span>
            </p>
          </div>

          <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
            <p className="text-[10px] font-bold text-slate-400 uppercase">Semester Result</p>
            <p
              className={`font-black text-sm mt-1 ${
                currentMemo?.results?.failedSubjects > 0 ? 'text-rose-600' : 'text-emerald-700'
              }`}
            >
              {currentMemo?.results?.resultStatus || 'PASSED'}
            </p>
            <p className="text-[10px] font-medium text-slate-500 mt-0.5">
              {currentMemo?.results?.remarks}
            </p>
          </div>
        </div>

        {/* Official Signatures & Verification Seal */}
        <div className="mt-12 pt-6 border-t border-dashed border-slate-300 flex items-end justify-between text-center text-xs">
          <div className="space-y-1">
            <div className="w-32 border-b border-slate-400 mx-auto"></div>
            <p className="font-bold text-slate-600 text-[11px]">Prepared & Checked By</p>
            <p className="text-[9px] text-slate-400 font-medium">Evaluation Cell</p>
          </div>

          <div className="hidden sm:block">
            <div className="w-20 h-20 rounded-full border-2 border-slate-300 flex items-center justify-center mx-auto opacity-40">
              <span className="text-[9px] font-black uppercase text-slate-500 leading-tight">
                AUTONOMOUS<br />EXAM CELL<br />SEAL
              </span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="w-36 border-b border-slate-400 mx-auto"></div>
            <p className="font-extrabold text-slate-900 text-[11px]">Controller of Examinations</p>
            <p className="text-[9px] text-slate-400 font-medium">Campus2Career University</p>
          </div>
        </div>
      </div>

      {/* UGC / JNTUK 10-Point Letter Grading Scale Reference (Hidden on Print) */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm print:hidden">
        <div className="flex items-center gap-2 mb-3">
          <HelpCircle className="w-4 h-4 text-brand-600" />
          <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider">
            Standard 10-Point Credit & Grading Scale Reference
          </h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2 text-center text-xs">
          <div className="p-2 rounded-lg bg-amber-50 border border-amber-200">
            <p className="font-black text-amber-800 text-sm">O</p>
            <p className="text-[10px] font-bold text-amber-700">10 Pts</p>
            <p className="text-[9px] text-slate-500">90 - 100%</p>
          </div>
          <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200">
            <p className="font-black text-emerald-800 text-sm">A+</p>
            <p className="text-[10px] font-bold text-emerald-700">9 Pts</p>
            <p className="text-[9px] text-slate-500">80 - 89%</p>
          </div>
          <div className="p-2 rounded-lg bg-emerald-50/70 border border-emerald-100">
            <p className="font-black text-emerald-800 text-sm">A</p>
            <p className="text-[10px] font-bold text-emerald-700">8 Pts</p>
            <p className="text-[9px] text-slate-500">70 - 79%</p>
          </div>
          <div className="p-2 rounded-lg bg-sky-50 border border-sky-200">
            <p className="font-black text-sky-800 text-sm">B+</p>
            <p className="text-[10px] font-bold text-sky-700">7 Pts</p>
            <p className="text-[9px] text-slate-500">60 - 69%</p>
          </div>
          <div className="p-2 rounded-lg bg-sky-50/70 border border-sky-100">
            <p className="font-black text-sky-800 text-sm">B</p>
            <p className="text-[10px] font-bold text-sky-700">6 Pts</p>
            <p className="text-[9px] text-slate-500">55 - 59%</p>
          </div>
          <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
            <p className="font-black text-slate-800 text-sm">C</p>
            <p className="text-[10px] font-bold text-slate-700">5 Pts</p>
            <p className="text-[9px] text-slate-500">50 - 54%</p>
          </div>
          <div className="p-2 rounded-lg bg-slate-50 border border-slate-200">
            <p className="font-black text-slate-800 text-sm">P</p>
            <p className="text-[10px] font-bold text-slate-700">4 Pts</p>
            <p className="text-[9px] text-slate-500">40 - 49%</p>
          </div>
          <div className="p-2 rounded-lg bg-rose-50 border border-rose-200">
            <p className="font-black text-rose-800 text-sm">F</p>
            <p className="text-[10px] font-bold text-rose-700">0 Pts</p>
            <p className="text-[9px] text-rose-600 font-bold">Backlog (&lt;40%)</p>
          </div>
        </div>
      </div>
      </>
      )}
    </div>
  );
}
