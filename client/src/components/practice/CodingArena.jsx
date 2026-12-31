import React, { useState, useEffect } from 'react';
import { Code2, Play, CheckCircle2, XCircle, Clock, Zap, ArrowRight, Check, RefreshCw } from 'lucide-react';
import { api } from '../../services/api';

export default function CodingArena({ onSolvedSuccess }) {
  const [problems, setProblems] = useState([]);
  const [selectedProblem, setSelectedProblem] = useState(null);
  const [problemDetail, setProblemDetail] = useState(null);
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [activeTab, setActiveTab] = useState('description'); // 'description' or 'submissions'
  const [submissions, setSubmissions] = useState([]);

  const fetchProblems = async () => {
    try {
      const list = await api.getCodingProblems();
      setProblems(list);
      if (list.length > 0 && !selectedProblem) {
        selectProblem(list[0].id);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const selectProblem = async (id) => {
    try {
      const p = await api.getCodingProblemDetail(id);
      setSelectedProblem(id);
      setProblemDetail(p);
      setSubmissionResult(null);

      // Set starter code
      const starter = p.starterCode?.[language] || p.starterCode?.['python'] || '# Write your solution here\n';
      setCode(starter);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchProblems();
  }, []);

  const handleLanguageChange = (lang) => {
    setLanguage(lang);
    if (problemDetail?.starterCode?.[lang]) {
      setCode(problemDetail.starterCode[lang]);
    }
  };

  const handleSubmitCode = async () => {
    if (!selectedProblem || !code) return;
    try {
      setSubmitting(true);
      setSubmissionResult(null);
      const res = await api.submitCode({
        problemId: selectedProblem,
        language,
        code
      });
      setSubmissionResult(res);
      await fetchProblems();
      if (onSolvedSuccess) onSolvedSuccess();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fetchSubmissions = async () => {
    try {
      const data = await api.getCodingSubmissions();
      setSubmissions(data);
    } catch (e) {
      console.error(e);
    }
  };

  const getDifficultyColor = (diff) => {
    switch (diff) {
      case 'Easy': return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case 'Medium': return 'text-amber-600 bg-amber-50 border-amber-200';
      case 'Hard': return 'text-rose-600 bg-rose-50 border-rose-200';
      default: return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Code2 className="w-5 h-5 text-brand-600" /> Algorithmic Coding Arena
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Solve curated interview problems across Arrays, Strings, Trees, Linked Lists, and Dynamic Programming.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
            {problems.filter(p => p.isSolved).length} / {problems.length} Solved
          </span>
        </div>
      </div>

      {/* Main Coding Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Problem List (3 cols) */}
        <div className="lg:col-span-4 space-y-3">
          <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider">Problem Set</h3>
          <div className="space-y-2 max-h-[75vh] overflow-y-auto pr-1">
            {problems.map(p => (
              <button
                key={p.id}
                onClick={() => selectProblem(p.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition flex items-center justify-between ${
                  selectedProblem === p.id
                    ? 'bg-brand-50 border-brand-300 shadow-sm'
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded border ${getDifficultyColor(p.difficulty)}`}>
                      {p.difficulty}
                    </span>
                    <span className="text-xs font-bold text-slate-800 line-clamp-1">{p.title}</span>
                  </div>
                  <p className="text-[11px] text-slate-500">{p.category} • {p.points} XP</p>
                </div>
                {p.isSolved && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: Code Editor & Problem Detail (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          {problemDetail && (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm flex flex-col">
              {/* Problem Title & Tabs */}
              <div className="p-5 border-b border-slate-200 bg-slate-50/60 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2.5 py-0.5 text-[10px] font-extrabold rounded-full border ${getDifficultyColor(problemDetail.difficulty)}`}>
                      {problemDetail.difficulty}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">{problemDetail.category}</span>
                  </div>
                  <h3 className="text-lg font-black text-slate-900">{problemDetail.title}</h3>
                </div>

                {/* Language Selector */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500 font-semibold">Language:</span>
                  <select
                    value={language}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    className="px-3 py-1.5 text-xs font-bold rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white"
                  >
                    <option value="python">Python 3</option>
                    <option value="javascript">JavaScript (Node.js)</option>
                    <option value="java">Java 17</option>
                    <option value="cpp">C++ 20</option>
                  </select>
                </div>
              </div>

              {/* Tabs: Description vs Submissions */}
              <div className="flex border-b border-slate-200 px-5 bg-white text-xs font-semibold text-slate-600">
                <button
                  onClick={() => setActiveTab('description')}
                  className={`py-2.5 px-3 border-b-2 transition ${
                    activeTab === 'description' ? 'border-brand-600 text-brand-600 font-bold' : 'border-transparent hover:text-slate-900'
                  }`}
                >
                  Description & Examples
                </button>
                <button
                  onClick={() => { setActiveTab('submissions'); fetchSubmissions(); }}
                  className={`py-2.5 px-3 border-b-2 transition ${
                    activeTab === 'submissions' ? 'border-brand-600 text-brand-600 font-bold' : 'border-transparent hover:text-slate-900'
                  }`}
                >
                  Submissions
                </button>
              </div>

              {/* Problem Content */}
              {activeTab === 'description' ? (
                <div className="p-6 space-y-4 max-h-[30vh] overflow-y-auto text-xs leading-relaxed text-slate-700">
                  <div className="whitespace-pre-line font-medium text-slate-800">
                    {problemDetail.description}
                  </div>

                  {problemDetail.sample_input && (
                    <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 font-mono text-[11px] space-y-1">
                      <p className="font-bold text-slate-600">Sample Input:</p>
                      <p className="text-slate-800">{problemDetail.sample_input}</p>
                      <p className="font-bold text-slate-600 mt-2">Sample Output:</p>
                      <p className="text-emerald-700">{problemDetail.sample_output}</p>
                    </div>
                  )}

                  {problemDetail.constraints && (
                    <div className="text-[11px] text-slate-500">
                      <span className="font-bold text-slate-700">Constraints: </span>
                      {problemDetail.constraints}
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-6 max-h-[30vh] overflow-y-auto">
                  {submissions.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-4">No submissions yet.</p>
                  ) : (
                    <div className="space-y-2">
                      {submissions.map(sub => (
                        <div key={sub.id} className="p-2.5 rounded-lg border border-slate-200 flex items-center justify-between text-xs">
                          <div className="flex items-center gap-2">
                            {sub.status === 'Accepted' ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-600" />
                            )}
                            <span className="font-bold text-slate-800">{sub.status}</span>
                            <span className="text-slate-400">({sub.language})</span>
                          </div>
                          <div className="flex items-center gap-3 text-[11px] text-slate-500">
                            <span>{sub.runtime_ms} ms</span>
                            <span>{new Date(sub.submitted_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Code Editor Box */}
              <div className="border-t border-slate-200 bg-slate-900 p-3">
                <div className="flex items-center justify-between text-slate-400 text-[11px] mb-2 px-1 font-mono">
                  <span>// Solution Editor ({language})</span>
                  <span>Auto-saved</span>
                </div>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  rows={11}
                  className="w-full bg-slate-950 text-slate-100 font-mono text-xs p-4 rounded-xl border border-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500 leading-relaxed resize-y"
                  placeholder="Type your algorithm code..."
                  spellCheck="false"
                />
              </div>

              {/* Action Toolbar */}
              <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
                <button
                  onClick={() => setCode(problemDetail.starterCode?.[language] || '')}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center gap-1 transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Reset Starter Code
                </button>

                <div className="flex items-center gap-3">
                  <button
                    onClick={handleSubmitCode}
                    disabled={submitting}
                    className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl transition flex items-center gap-2 shadow-sm disabled:opacity-50"
                  >
                    <Play className="w-4 h-4 fill-white" />
                    {submitting ? 'Testing Solution...' : 'Submit & Test Solution'}
                  </button>
                </div>
              </div>

              {/* Execution Result Box */}
              {submissionResult && (
                <div className={`p-4 border-t ${
                  submissionResult.isAccepted ? 'bg-emerald-50/80 border-emerald-200' : 'bg-rose-50/80 border-rose-200'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {submissionResult.isAccepted ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-600" />
                      )}
                      <span className={`text-sm font-black ${submissionResult.isAccepted ? 'text-emerald-900' : 'text-rose-900'}`}>
                        {submissionResult.status}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-slate-600">
                      {submissionResult.passedTests} / {submissionResult.totalTests} Test Cases Passed
                    </span>
                  </div>
                  <p className="text-xs text-slate-700">{submissionResult.message}</p>
                  <div className="mt-2 flex items-center gap-4 text-[11px] text-slate-500 font-mono">
                    <span>Runtime: {submissionResult.runtimeMs} ms</span>
                    <span>Memory: {submissionResult.memoryKb} KB</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
