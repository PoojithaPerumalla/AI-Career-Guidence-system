import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Sparkles, CheckCircle2, AlertTriangle, Play, Award, RotateCcw } from 'lucide-react';
import { api } from '../../services/api';

export default function MockInterviewView({ onEvaluateSuccess }) {
  const [questions, setQuestions] = useState([]);
  const [selectedQuestionIndex, setSelectedQuestionIndex] = useState(0);
  const [studentAnswer, setStudentAnswer] = useState('');
  const [evaluating, setEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchQuestionsAndHistory = async () => {
    try {
      setLoading(true);
      const qData = await api.getInterviewQuestions();
      setQuestions(qData.questions || []);
      const hData = await api.getInterviewHistory();
      setHistory(hData || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestionsAndHistory();
  }, []);

  const handleEvaluate = async () => {
    if (!studentAnswer.trim()) return;
    try {
      setEvaluating(true);
      const currentQ = questions[selectedQuestionIndex];
      const res = await api.evaluateInterview({
        roleCategory: 'Technical Interview',
        questionText: currentQ,
        studentAnswer: studentAnswer.trim()
      });
      setEvaluation(res.evaluation);
      await fetchQuestionsAndHistory();
      if (onEvaluateSuccess) onEvaluateSuccess();
    } catch (err) {
      alert(err.message);
    } finally {
      setEvaluating(false);
    }
  };

  const loadExemplaryAnswer = () => {
    setStudentAnswer(
      `First, a process is an independent execution unit that has its own isolated virtual memory space, file handles, and system resources. In contrast, a thread is a lightweight execution sub-unit within a process that shares the same virtual address space, heap, and open files, but maintains its own program counter, CPU registers, and stack.

Context switching between processes incurs high latency because the CPU must invalidate Translation Lookaside Buffers (TLB), save memory map descriptors, and flush hardware cache lines. Thread context switching within the same process retains memory mappings and shared caching, reducing switching overhead by roughly an order of magnitude. For example, high-throughput microservices utilize thread pools or asynchronous event loops to minimize expensive OS-level process context switches.`
    );
  };

  const currentQ = questions[selectedQuestionIndex];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider rounded-full bg-purple-50 text-purple-700 border border-purple-200">
            Simulated Campus Round
          </span>
          <h2 className="text-xl font-bold text-slate-900 mt-2">AI Technical Mock Interview</h2>
          <p className="text-xs text-slate-500 mt-1">
            Simulate real company technical screening rounds. AI grades concept depth, clarity, and trade-off analysis.
          </p>
        </div>

        <button
          onClick={loadExemplaryAnswer}
          className="px-3.5 py-1.5 text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 rounded-lg border border-purple-200 transition"
        >
          Insert Exemplary Answer
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Interview Session (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
          {/* Question Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Interview Question:</label>
            <div className="space-y-2">
              {questions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSelectedQuestionIndex(idx);
                    setEvaluation(null);
                  }}
                  className={`w-full text-left p-3 rounded-xl border text-xs transition flex items-start gap-2.5 ${
                    selectedQuestionIndex === idx
                      ? 'bg-purple-50 border-purple-300 text-purple-900 font-bold shadow-sm'
                      : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 font-bold ${
                    selectedQuestionIndex === idx ? 'bg-purple-600 text-white' : 'bg-slate-100 text-slate-500'
                  }`}>
                    {idx + 1}
                  </span>
                  <span>{q}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Student Answer Box */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold text-slate-700">Your Answer:</label>
              <span className="text-[11px] text-slate-400 font-mono">{studentAnswer.split(/\s+/).filter(Boolean).length} Words</span>
            </div>
            <textarea
              value={studentAnswer}
              onChange={(e) => setStudentAnswer(e.target.value)}
              rows={8}
              placeholder="Structure your answer with clear points, technical terminology, and practical examples..."
              className="w-full text-xs font-sans p-4 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-500 leading-relaxed text-slate-800 bg-slate-50/40"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              onClick={() => { setStudentAnswer(''); setEvaluation(null); }}
              className="px-3 py-1.5 text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear
            </button>
            <button
              onClick={handleEvaluate}
              disabled={evaluating || !studentAnswer.trim()}
              className="px-6 py-2.5 text-xs font-extrabold text-white bg-purple-600 hover:bg-purple-700 rounded-xl transition shadow-md flex items-center gap-2 disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              {evaluating ? 'Evaluating Multi-Pillar Response...' : 'Submit for AI Evaluation'}
            </button>
          </div>
        </div>

        {/* Right Column: AI Evaluation Report (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {evaluation ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-5">
              {/* Score Header */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-purple-900 to-slate-900 text-white flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-purple-200 uppercase tracking-wider">Interview Score</p>
                  <p className="text-3xl font-black text-amber-300 mt-1">{evaluation.overallScore} / 100</p>
                  <p className="text-[11px] text-purple-200 mt-0.5">
                    {evaluation.overallScore >= 75 ? 'Recommended for Final Round' : 'Needs practice with technical examples'}
                  </p>
                </div>
                <div className="w-14 h-14 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
                  <Award className="w-7 h-7 text-amber-300" />
                </div>
              </div>

              {/* Multi-pillar subscores */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="block font-black text-purple-700 text-sm">{evaluation.technicalScore}%</span>
                  <span className="text-[10px] text-slate-500 font-semibold">Technical</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="block font-black text-brand-700 text-sm">{evaluation.communicationScore}%</span>
                  <span className="text-[10px] text-slate-500 font-semibold">Clarity</span>
                </div>
                <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  <span className="block font-black text-emerald-700 text-sm">{evaluation.problemSolvingScore}%</span>
                  <span className="text-[10px] text-slate-500 font-semibold">Reasoning</span>
                </div>
              </div>

              {/* Strengths */}
              {evaluation.strengths && evaluation.strengths.length > 0 && (
                <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200 space-y-1.5">
                  <p className="text-xs font-bold text-emerald-900">Strengths:</p>
                  <ul className="text-xs text-emerald-800 space-y-1">
                    {evaluation.strengths.map((s, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Improvement Areas */}
              {evaluation.improvementAreas && evaluation.improvementAreas.length > 0 && (
                <div className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200 space-y-1.5">
                  <p className="text-xs font-bold text-amber-900">Improvement Tips:</p>
                  <ul className="text-xs text-amber-800 space-y-1">
                    {evaluation.improvementAreas.map((imp, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-amber-600 font-bold">•</span>
                        <span>{imp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Feedback Text */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                <span className="font-bold text-slate-900">Evaluator Note: </span>
                {evaluation.feedbackText}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400">
              <Mic className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-medium">Select a question, formulate your response, and submit for simulated interviewer scoring.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
