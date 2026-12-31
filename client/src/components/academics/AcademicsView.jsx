import React, { useState, useEffect } from 'react';
import {
  GraduationCap,
  Award,
  TrendingUp,
  Download,
  FileText,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Search,
  Upload,
  Calendar,
  Layers,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  Sparkles,
  RefreshCw,
  Eye,
  Building2,
  HelpCircle,
  LineChart
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

export default function AcademicsView({ initialTab = 'marks' }) {
  const { student } = useAuth();
  const [summary, setSummary] = useState(null);
  const [semesters, setSemesters] = useState([]);
  const [selectedSemester, setSelectedSemester] = useState('1-1');
  const [semesterSubjects, setSemesterSubjects] = useState([]);
  const [semesterInfo, setSemesterInfo] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subjectsLoading, setSubjectsLoading] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadData, setUploadData] = useState({ fileName: '', semesterCode: '4-1', subjectsJson: '' });
  const [uploadStatus, setUploadStatus] = useState(null);

  const fetchAcademics = async () => {
    try {
      setLoading(true);
      const [sum, sems, chart, ins] = await Promise.all([
        api.getAcademicsSummary(),
        api.getAcademicsSemesters(),
        api.getAcademicsChart(),
        api.getAcademicsInsights()
      ]);
      setSummary(sum);
      setSemesters(sems || []);
      setChartData(chart);
      setInsights(ins);

      if (sems && sems.length > 0) {
        const defaultSem = sems[sems.length - 1]?.semester_code || sems[0]?.semester_code || '1-1';
        setSelectedSemester(defaultSem);
        await fetchSubjects(defaultSem);
      }
    } catch (err) {
      console.error('Failed to load academics data:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchSubjects = async (semCode) => {
    try {
      setSubjectsLoading(true);
      const data = await api.getAcademicsSubjects(semCode);
      setSemesterSubjects(data.subjects || []);
      setSemesterInfo(data.semesterInfo || null);
    } catch (err) {
      console.error('Failed to load semester subjects:', err);
    } finally {
      setSubjectsLoading(false);
    }
  };

  useEffect(() => {
    fetchAcademics();
  }, [student?.id]);

  const handleSelectSemester = (semCode) => {
    setSelectedSemester(semCode);
    fetchSubjects(semCode);
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    try {
      setUploadStatus({ type: 'loading', message: 'Validating and parsing uploaded marks memo...' });
      let parsedSubs = [];
      try {
        parsedSubs = JSON.parse(uploadData.subjectsJson);
      } catch (e) {
        throw new Error('Please provide valid JSON format for subjects array.');
      }

      const res = await api.uploadAcademicsMemo({
        fileName: uploadData.fileName || 'uploaded_marks_memo.pdf',
        semesterCode: uploadData.semesterCode,
        subjects: parsedSubs
      });

      setUploadStatus({ type: 'success', message: res.message });
      setTimeout(() => {
        setUploadModalOpen(false);
        setUploadStatus(null);
        fetchAcademics();
      }, 1500);
    } catch (err) {
      setUploadStatus({ type: 'error', message: err.message });
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Extracting Official JNTUK B.Tech Academic Records...
          </p>
        </div>
      </div>
    );
  }

  // Reactive state derived strictly from authenticated student profile
  const activeStudentHtno = student?.student_id_number || '';
  const activeStudentName = student?.full_name || 'Student';
  const activeBranch = student?.department || student?.department_name || 'Engineering';
  const hasAcademicData = summary?.hasAcademicData !== false && Boolean(semesters && semesters.length > 0);

  const activeSummary = summary;
  const activeSemesters = semesters || [];

  // Validate selectedSemester against activeSemesters
  const validSemesterCode = activeSemesters.some(s => s.semester_code === selectedSemester)
    ? selectedSemester
    : (activeSemesters[activeSemesters.length - 1]?.semester_code || '1-1');

  const activeSubjects = semesterSubjects;
  const activeSemesterInfo = semesterInfo;
  const activeInsights = insights;

  const sgs = activeSemesters.map(s => s.sgpa).filter(Boolean);
  const minSgpa = sgs.length > 0 ? Math.min(...sgs).toFixed(2) : '0.00';
  const maxSgpa = sgs.length > 0 ? Math.max(...sgs).toFixed(2) : '0.00';

  // Find source PDF for current semester
  const currentSourcePdf = activeSubjects[0]?.source_pdf || `${validSemesterCode} sem.pdf`;

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-16">
      {/* Header & Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-brand-50 border border-brand-200 text-brand-700 text-[11px] font-black uppercase tracking-wider">
              JNTUK R23 / R20 Autonomous Framework
            </span>
            <span className="text-xs font-semibold text-slate-400">• Source: 7 Official Examination PDFs</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1 flex items-center gap-2.5">
            <GraduationCap className="w-8 h-8 text-brand-600" />
            Academics & Semester Performance
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Real semester-by-semester SGPA, cumulative CGPA, credit-weighted calculations, and original verified PDFs.
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={() => setUploadModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg shadow-sm transition"
          >
            <Upload className="w-4 h-4 text-brand-600" />
            Upload New Memo
          </button>

          {hasAcademicData && (
            <>
              <a
                href={`/api/academics/memo-pdf/${encodeURIComponent(activeStudentHtno)}/${encodeURIComponent(validSemesterCode)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-brand-600 hover:bg-brand-700 text-white rounded-lg shadow-sm transition"
              >
                <FileText className="w-4 h-4" />
                Marks Memo PDF
              </a>

              <a
                href={`/api/academics/pdf/${encodeURIComponent(currentSourcePdf)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-slate-900 hover:bg-black text-white rounded-lg shadow-sm transition"
              >
                <Download className="w-4 h-4" />
                Download {currentSourcePdf}
              </a>
            </>
          )}
        </div>
      </div>

      {!hasAcademicData ? (
        <div className="bg-amber-50 border-2 border-amber-200/80 rounded-2xl p-8 text-center max-w-2xl mx-auto my-8 space-y-4 shadow-sm">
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
            <span>Roll Number: <strong className="text-slate-900">{activeStudentHtno || '—'}</strong></span>
            <span>•</span>
            <span>Department: <strong className="text-brand-600">{activeBranch}</strong></span>
          </div>
          <div className="pt-2">
            <button
              onClick={() => setUploadModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold rounded-xl shadow transition"
            >
              <Upload className="w-4 h-4" />
              Upload Marks Memo PDF
            </button>
          </div>
        </div>
      ) : (
        <>

      {/* SECTION 1: Academic Summary (5 Key Indicators) */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3.5">
        {/* Cumulative CGPA */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-brand-500/10 rounded-bl-full pointer-events-none"></div>
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">CGPA</p>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-brand-600">{(activeSummary?.cgpa || 0).toFixed(2)}</span>
            <span className="text-xs text-slate-400 font-bold">/ 10</span>
          </div>
          <p className="text-[10px] font-medium text-slate-500 mt-1 line-clamp-1">
            {activeSummary?.classification || 'Second Class'}
          </p>
        </div>

        {/* Latest SGPA */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Latest SGPA</p>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-slate-900">{(activeSummary?.latestSgpa || 0).toFixed(2)}</span>
            <span className="text-xs text-slate-400 font-bold">/ 10</span>
          </div>
          <p className="text-[10px] font-medium text-slate-500 mt-1">
            Semester {validSemesterCode}
          </p>
        </div>

        {/* Passed Subjects */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Passed Subjects</p>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-2xl font-black text-emerald-600">{activeSummary?.passedSubjectsCount || 0}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          </div>
          <p className="text-[10px] font-medium text-emerald-700 mt-1">
            Courses Cleared
          </p>
        </div>

        {/* Failed Subjects / Active Backlogs */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Failed Subjects</p>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className={`text-2xl font-black ${(activeSummary?.failedSubjectsCount || 0) > 0 ? 'text-rose-600' : 'text-slate-800'}`}>
              {activeSummary?.failedSubjectsCount || 0}
            </span>
            {(activeSummary?.failedSubjectsCount || 0) > 0 ? (
              <AlertTriangle className="w-4 h-4 text-rose-500" />
            ) : (
              <span className="text-[10px] font-bold text-emerald-600">0 Backlogs</span>
            )}
          </div>
          <p className="text-[10px] font-medium text-slate-500 mt-1">
            {(activeSummary?.failedSubjectsCount || 0) > 0 ? 'Pending Arrears' : 'Clear Record'}
          </p>
        </div>

        {/* Total Credits */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm col-span-2 sm:col-span-1">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Credits</p>
          <div className="flex items-baseline gap-1 mt-1">
            <span className="text-2xl font-black text-purple-600">{activeSummary?.totalCreditsEarned || 0}</span>
            <span className="text-xs text-slate-400 font-bold">Credits</span>
          </div>
          <p className="text-[10px] font-medium text-slate-500 mt-1">
            {activeSemesters.length} Semesters Completed
          </p>
        </div>
      </div>

      {/* SECTION 2 & 3: Performance Chart + Semester Performance Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Performance Chart (5 Cols) */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
                <LineChart className="w-4 h-4 text-brand-600" />
                SGPA Progression Chart
              </h3>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Target: 7.00
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mb-4">
              Visualizing SGPA trend across official semesters.
            </p>

            {/* Interactive SVG Chart */}
            <div className="h-44 w-full flex items-end pt-6 pb-2 px-2 relative">
              {/* Benchmark Reference Line at 7.0 */}
              <div
                className="absolute left-0 right-0 border-b border-dashed border-slate-300 pointer-events-none"
                style={{ bottom: `${(7.0 / 10.0) * 100}%` }}
              >
                <span className="absolute right-0 -top-3 text-[9px] font-bold text-slate-400">Benchmark 7.0</span>
              </div>

              <div className="w-full flex items-end justify-between gap-2 h-full z-10">
                {activeSemesters.map((s) => {
                  const heightPct = Math.max(10, Math.min(100, (s.sgpa / 10) * 100));
                  const isSelected = validSemesterCode === s.semester_code;
                  return (
                    <button
                      key={s.semester_code}
                      onClick={() => handleSelectSemester(s.semester_code)}
                      className="flex-1 flex flex-col items-center gap-1.5 group focus:outline-none"
                    >
                      <span className="text-[10px] font-black text-slate-700 opacity-0 group-hover:opacity-100 transition">
                        {s.sgpa.toFixed(2)}
                      </span>
                      <div className="w-full max-w-[28px] h-32 flex items-end">
                        <div
                          style={{ height: `${heightPct}%` }}
                          className={`w-full rounded-t-md transition-all ${
                            isSelected
                              ? 'bg-gradient-to-t from-brand-600 to-indigo-500 shadow-sm'
                              : 'bg-slate-200 group-hover:bg-brand-300'
                          }`}
                        ></div>
                      </div>
                      <span
                        className={`text-[10px] font-bold ${
                          isSelected ? 'text-brand-600 font-extrabold' : 'text-slate-500'
                        }`}
                      >
                        {s.semester_code}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
            <span>Minimum SGPA: <strong className="text-slate-700">{minSgpa}</strong></span>
            <span>Maximum SGPA: <strong className="text-slate-700">{maxSgpa}</strong></span>
            <span>Weighted CGPA: <strong className="text-brand-600">{(activeSummary?.cgpa || 0).toFixed(2)}</strong></span>
          </div>
        </div>

        {/* Semester Performance Table (7 Cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-black text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-brand-600" />
              Semester Performance History
            </h3>
            <span className="text-xs text-slate-400 font-semibold">Click row to inspect subjects</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3">Semester</th>
                  <th className="py-2.5 px-2 text-center">SGPA</th>
                  <th className="py-2.5 px-2 text-center">Credits</th>
                  <th className="py-2.5 px-3 text-center">Result Status</th>
                  <th className="py-2.5 px-3 text-right">Source PDF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {activeSemesters.map((s) => {
                  const isSelected = validSemesterCode === s.semester_code;
                  const isSupplySem = s.semester_code === '3-1';
                  const pdfName = isSupplySem ? '3-1 sem.pdf' : `${s.semester_code} sem.pdf`;
                  const actualPdf = s.semester_code === '2-1' ? '2-1 results.pdf' : pdfName;

                  return (
                    <tr
                      key={s.semester_code}
                      onClick={() => handleSelectSemester(s.semester_code)}
                      className={`cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-brand-50/70 font-semibold text-brand-900'
                          : 'hover:bg-slate-50'
                      }`}
                    >
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900">{s.semester_code}</span>
                          {isSupplySem && (
                            <span className="text-[9px] bg-amber-100 text-amber-800 font-extrabold px-1.5 py-0.5 rounded">
                              Supply Cleared
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-2 text-center font-black text-brand-600">
                        {s.sgpa.toFixed(2)}
                      </td>
                      <td className="py-3 px-2 text-center font-mono">
                        {s.earned_credits || s.credits} Cr
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
                          s.status === 'PASSED' ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'
                        }`}>
                          {s.status === 'PASSED' ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <AlertTriangle className="w-3 h-3 text-rose-600" />}
                          {s.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <a
                          href={`/api/academics/pdf/${encodeURIComponent(actualPdf)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-brand-600 underline"
                        >
                          <Eye className="w-3 h-3" />
                          {actualPdf}
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* SECTION 4: Subject-wise Marks Table with Semester Selector */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-3 border-b border-slate-200">
          <div>
            <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
              <Layers className="w-5 h-5 text-brand-600" />
              Subject-wise Marks & Grade Breakdown
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Extracted from official university examination score sheets with credit-weighted points.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">Select Semester:</span>
            <div className="relative">
              <select
                value={validSemesterCode}
                onChange={(e) => handleSelectSemester(e.target.value)}
                className="appearance-none bg-slate-50 border border-slate-200 rounded-lg px-3.5 py-1.5 pr-8 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
              >
                {activeSemesters.map((s) => (
                  <option key={s.semester_code} value={s.semester_code}>
                    Semester {s.semester_code} (SGPA: {s.sgpa.toFixed(2)})
                  </option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Selected Semester Banner info */}
        <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-slate-900 uppercase">
              Semester {validSemesterCode}
            </span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-600 font-medium">
              {activeSemesterInfo?.exam_title || `Examination Session ${validSemesterCode}`}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="font-bold text-slate-700">
              SGPA: <strong className="text-brand-600 font-black">{activeSemesterInfo?.sgpa?.toFixed(2) || '—'}</strong>
            </span>
            <span className="font-bold text-slate-700">
              Credits: <strong className="text-slate-900">{activeSemesterInfo?.earned_credits || activeSubjects.reduce((a, b) => a + (b.credits || 0), 0)}</strong>
            </span>
            <a
              href={`/api/academics/pdf/${encodeURIComponent(currentSourcePdf)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-brand-600 hover:underline text-[11px]"
            >
              <ExternalLink className="w-3 h-3" />
              View Source PDF ({currentSourcePdf})
            </a>
          </div>
        </div>

        {/* Subjects Table */}
        <div className="overflow-x-auto">
          {subjectsLoading ? (
            <div className="py-8 text-center text-xs font-bold text-slate-400 animate-pulse">
              Loading Semester {validSemesterCode} subject scores...
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 border-y border-slate-200 text-slate-800 font-extrabold text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3">Sub Code</th>
                  <th className="py-2.5 px-3">Subject Name</th>
                  <th className="py-2.5 px-2 text-center">Internals</th>
                  <th className="py-2.5 px-2 text-center">Grade</th>
                  <th className="py-2.5 px-2 text-center">Grade Pt</th>
                  <th className="py-2.5 px-2 text-center">Credits</th>
                  <th className="py-2.5 px-2 text-center">C × G</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3 text-right">Source PDF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                {activeSubjects.map((sub, idx) => {
                  const isFail = !sub.is_passed || ['F', 'ABSENT', 'AB'].includes(String(sub.grade).toUpperCase());
                  const isAudit = sub.credits === 0 || ['COMPLETED', 'CM', 'COMPLE'].includes(sub.grade);
                  const isSupplyItem = sub.is_supply || (validSemesterCode === '3-1' && ['R233105A', 'R2331541'].includes(sub.subject_code));

                  return (
                    <tr key={idx} className={isFail ? 'bg-rose-50/50' : 'hover:bg-slate-50'}>
                      <td className="py-3 px-3 font-mono font-bold text-slate-900">{sub.subject_code}</td>
                      <td className="py-3 px-3 font-semibold text-slate-900">
                        {sub.subject_name}
                        {isSupplyItem && (
                          <span className="ml-2 text-[9px] font-bold px-1.5 py-0.2 rounded bg-amber-100 text-amber-800">
                            Cleared in 3-1 Supply
                          </span>
                        )}
                        {isAudit && (
                          <span className="ml-2 text-[9px] font-bold px-1.5 py-0.2 rounded bg-slate-200 text-slate-700">
                            Audit / Non-Credit
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-2 text-center font-mono">{sub.internal_marks || 'N/A'}</td>
                      <td className="py-3 px-2 text-center">
                        <span
                          className={`inline-block px-2 py-0.5 rounded font-black text-[11px] ${
                            isFail
                              ? 'bg-rose-600 text-white'
                              : sub.grade === 'S' || sub.grade === 'O'
                              ? 'bg-amber-100 text-amber-800'
                              : sub.grade.startsWith('A')
                              ? 'bg-emerald-100 text-emerald-800'
                              : sub.grade.startsWith('B')
                              ? 'bg-sky-100 text-sky-800'
                              : 'bg-slate-100 text-slate-800'
                          }`}
                        >
                          {sub.grade}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-center font-mono font-bold">{sub.grade_point}</td>
                      <td className="py-3 px-2 text-center font-mono font-bold">{sub.credits}</td>
                      <td className="py-3 px-2 text-center font-mono font-black text-brand-700">
                        {(sub.credits * sub.grade_point).toFixed(1)}
                      </td>
                      <td className="py-3 px-3 text-center">
                        <span
                          className={`inline-flex items-center gap-1 text-[11px] font-extrabold ${
                            isFail ? 'text-rose-600' : 'text-emerald-600'
                          }`}
                        >
                          {isFail ? <XCircle className="w-3.5 h-3.5" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                          {isFail ? 'FAIL' : 'PASS'}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        <a
                          href={`/api/academics/pdf/${encodeURIComponent(sub.source_pdf || currentSourcePdf)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-500 hover:text-brand-600 hover:underline"
                        >
                          <FileText className="w-3 h-3 text-slate-400" />
                          {sub.source_pdf || currentSourcePdf}
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* SECTION 5: Academic Insights (Strong Subjects & Needs Improvement) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strong Subjects */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
              ★
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Strong Academic Areas (High Grade S / A)
              </h4>
              <p className="text-[11px] text-slate-500">Derived strictly from verified examination records.</p>
            </div>
          </div>

          <div className="space-y-2">
            {activeInsights?.strongSubjects?.map((sub, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-emerald-50/50 border border-emerald-100 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900">{sub.name}</p>
                  <p className="text-[10px] text-slate-500 font-mono">
                    Code: {sub.code} • Sem {sub.semester}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded font-black text-[11px] bg-emerald-200 text-emerald-900">
                  Grade {sub.grade} (10 Pts)
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Needs Improvement */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
              !
            </div>
            <div>
              <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                Areas for Focus (Grades D / E / Re-appears)
              </h4>
              <p className="text-[11px] text-slate-500">Core theory subjects requiring conceptual revision.</p>
            </div>
          </div>

          <div className="space-y-2">
            {activeInsights?.improvementAreas?.map((sub, idx) => (
              <div
                key={idx}
                className="p-2.5 rounded-lg bg-amber-50/50 border border-amber-100 flex items-center justify-between text-xs"
              >
                <div>
                  <p className="font-bold text-slate-900">{sub.name}</p>
                  <p className="text-[10px] text-slate-500 font-mono">
                    Code: {sub.code} • Sem {sub.semester}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded font-black text-[11px] bg-amber-200 text-amber-900">
                  Grade {sub.grade} ({sub.gradePoint} Pts)
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SECTION 6: JNTUK R23 Grading Reference Guide */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-3">
          <HelpCircle className="w-4 h-4 text-brand-600" />
          <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
            Official JNTUK 10-Point Letter Grading Scale Formula
          </h4>
        </div>
        <p className="text-xs text-slate-600 mb-3">
          SGPA is computed as: <strong className="text-slate-900 font-mono">SGPA = Σ(Ci × Gi) / ΣCi</strong>, where Ci is the course credits and Gi is the grade points obtained. CGPA is computed cumulatively across all registered semesters.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2 text-center text-xs">
          <div className="p-2 rounded bg-amber-50 border border-amber-200">
            <span className="font-black text-amber-800 text-sm">O / S</span>
            <p className="text-[10px] font-bold text-amber-700">10 Points</p>
            <p className="text-[9px] text-slate-500">Outstanding (≥90%)</p>
          </div>
          <div className="p-2 rounded bg-emerald-50 border border-emerald-200">
            <span className="font-black text-emerald-800 text-sm">A+</span>
            <p className="text-[10px] font-bold text-emerald-700">9 Points</p>
            <p className="text-[9px] text-slate-500">Excellent (80-89%)</p>
          </div>
          <div className="p-2 rounded bg-emerald-50/70 border border-emerald-100">
            <span className="font-black text-emerald-800 text-sm">A / B+</span>
            <p className="text-[10px] font-bold text-emerald-700">8 Points</p>
            <p className="text-[9px] text-slate-500">Very Good (70-79%)</p>
          </div>
          <div className="p-2 rounded bg-sky-50 border border-sky-200">
            <span className="font-black text-sky-800 text-sm">B</span>
            <p className="text-[10px] font-bold text-sky-700">7 Points</p>
            <p className="text-[9px] text-slate-500">Good (60-69%)</p>
          </div>
          <div className="p-2 rounded bg-sky-50/70 border border-sky-100">
            <span className="font-black text-sky-800 text-sm">C</span>
            <p className="text-[10px] font-bold text-sky-700">6 Points</p>
            <p className="text-[9px] text-slate-500">Fair (50-59%)</p>
          </div>
          <div className="p-2 rounded bg-slate-50 border border-slate-200">
            <span className="font-black text-slate-800 text-sm">D</span>
            <p className="text-[10px] font-bold text-slate-700">5 Points</p>
            <p className="text-[9px] text-slate-500">Satisfactory (45-49%)</p>
          </div>
          <div className="p-2 rounded bg-slate-50 border border-slate-200">
            <span className="font-black text-slate-800 text-sm">E / P</span>
            <p className="text-[10px] font-bold text-slate-700">4 Points</p>
            <p className="text-[9px] text-slate-500">Pass (40-44%)</p>
          </div>
          <div className="p-2 rounded bg-rose-50 border border-rose-200">
            <span className="font-black text-rose-800 text-sm">F</span>
            <p className="text-[10px] font-bold text-rose-700">0 Points</p>
            <p className="text-[9px] text-rose-600 font-bold">Fail (&lt;40%)</p>
          </div>
        </div>
      </div>
      </>
      )}

      {/* Upload New Marks Memo Modal */}
      {uploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                <Upload className="w-5 h-5 text-brand-600" />
                Upload New Marks Memo PDF
              </h3>
              <button
                onClick={() => setUploadModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">PDF File Name</label>
                <input
                  type="text"
                  placeholder="e.g. 4-1 sem.pdf"
                  value={uploadData.fileName}
                  onChange={(e) => setUploadData({ ...uploadData, fileName: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Semester Code</label>
                <input
                  type="text"
                  placeholder="e.g. 4-1"
                  value={uploadData.semesterCode}
                  onChange={(e) => setUploadData({ ...uploadData, semesterCode: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-800"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Parsed Subject Marks JSON (Array of objects)
                </label>
                <textarea
                  rows={6}
                  placeholder='[{"code": "CS401", "name": "Cloud Computing", "internal_marks": "28", "grade": "A", "credits": 3.0}]'
                  value={uploadData.subjectsJson}
                  onChange={(e) => setUploadData({ ...uploadData, subjectsJson: e.target.value })}
                  className="w-full font-mono text-[11px] p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-800 focus:outline-none"
                />
              </div>

              {uploadStatus && (
                <div
                  className={`p-3 rounded-lg text-xs font-semibold ${
                    uploadStatus.type === 'error'
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : uploadStatus.type === 'success'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : 'bg-brand-50 text-brand-700 border border-brand-200'
                  }`}
                >
                  {uploadStatus.message}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(false)}
                  className="px-4 py-2 text-slate-600 font-bold hover:bg-slate-100 rounded-lg transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-lg shadow-sm transition"
                >
                  Process & Record Results
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
