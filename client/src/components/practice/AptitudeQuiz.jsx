import React, { useState, useEffect } from 'react';
import { Calculator, Clock, CheckCircle2, XCircle, AlertTriangle, ArrowRight, RefreshCw, Award } from 'lucide-react';
import { api } from '../../services/api';

export default function AptitudeQuiz({ onCompletedSuccess }) {
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeLeft, setTimeLeft] = useState(600); // 10 minutes

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        const data = await api.getAptitudeQuestions();
        setQuestions(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  // Simple countdown timer
  useEffect(() => {
    if (timeLeft <= 0 || result) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, result]);

  const handleSelectOption = (optionKey) => {
    if (result) return;
    const currentQ = questions[currentIndex];
    setSelectedAnswers(prev => ({
      ...prev,
      [currentQ.id]: optionKey
    }));
  };

  const handleSubmit = async () => {
    try {
      setSubmitting(true);
      const res = await api.submitAptitude({
        assessmentId: 1,
        answers: selectedAnswers
      });
      setResult(res.evaluation);
      if (onCompletedSuccess) onCompletedSuccess();
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const currentQ = questions[currentIndex];
  const totalCount = questions.length;
  const answeredCount = Object.keys(selectedAnswers).length;

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        <p className="text-xs text-slate-500">Loading aptitude assessment questions...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-brand-600" /> Aptitude & Technical Assessment
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Standard campus placement test covering Quantitative, Logical Reasoning, and Core CS Fundamentals.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3 py-1.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 text-xs font-bold flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-amber-600" />
            <span>Time Left: {formatTime(timeLeft)}</span>
          </div>
          <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
            {answeredCount} / {totalCount} Answered
          </span>
        </div>
      </div>

      {/* Main Quiz Flow */}
      {!result ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Question Stepper (3 cols) */}
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-600 uppercase tracking-wider">Question Navigator</h3>
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const isAnswered = selectedAnswers[q.id] !== undefined;
                const isCurrent = currentIndex === idx;
                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={`h-9 rounded-lg text-xs font-bold transition flex items-center justify-center border ${
                      isCurrent
                        ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                        : (isAnswered ? 'bg-emerald-50 text-emerald-700 border-emerald-300' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100')
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-slate-100 space-y-2 text-[11px] text-slate-500">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-emerald-100 border border-emerald-300"></span>
                <span>Answered</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-brand-600"></span>
                <span>Current Question</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded bg-slate-100 border border-slate-200"></span>
                <span>Not Attempted</span>
              </div>
            </div>

            <button
              onClick={handleSubmit}
              disabled={submitting || answeredCount === 0}
              className="w-full mt-4 py-2.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition shadow-md disabled:opacity-50"
            >
              {submitting ? 'Submitting Answers...' : 'Submit Assessment'}
            </button>
          </div>

          {/* Current Question & Options (8 cols) */}
          {currentQ && (
            <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-brand-600 bg-brand-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
                  Question {currentIndex + 1} of {totalCount} • {currentQ.category}
                </span>
                <span className="text-[11px] font-semibold text-slate-500 capitalize">
                  Difficulty: {currentQ.difficulty}
                </span>
              </div>

              <div className="text-sm font-bold text-slate-900 leading-relaxed">
                {currentQ.question_text}
              </div>

              {/* Options A, B, C, D */}
              <div className="space-y-3">
                {[
                  { key: 'A', text: currentQ.option_a },
                  { key: 'B', text: currentQ.option_b },
                  { key: 'C', text: currentQ.option_c },
                  { key: 'D', text: currentQ.option_d }
                ].map(opt => {
                  const isSelected = selectedAnswers[currentQ.id] === opt.key;
                  return (
                    <button
                      key={opt.key}
                      onClick={() => handleSelectOption(opt.key)}
                      className={`w-full text-left p-3.5 rounded-xl border text-xs font-medium transition flex items-center gap-3 ${
                        isSelected
                          ? 'bg-brand-50 border-brand-400 text-brand-900 shadow-sm ring-1 ring-brand-400 font-bold'
                          : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                      }`}
                    >
                      <span className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                        isSelected ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {opt.key}
                      </span>
                      <span>{opt.text}</span>
                    </button>
                  );
                })}
              </div>

              {/* Prev / Next navigation */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                  disabled={currentIndex === 0}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 disabled:opacity-30"
                >
                  ← Previous
                </button>
                <button
                  onClick={() => setCurrentIndex(prev => Math.min(totalCount - 1, prev + 1))}
                  disabled={currentIndex === totalCount - 1}
                  className="px-4 py-2 text-xs font-bold text-brand-600 hover:text-brand-700 disabled:opacity-30"
                >
                  Next Question →
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Results Report */
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm text-center">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-3 shadow-md ${
              result.passed ? 'bg-emerald-100 text-emerald-600' : 'bg-amber-100 text-amber-600'
            }`}>
              <Award className="w-8 h-8" />
            </div>

            <h3 className="text-xl font-black text-slate-900">
              {result.passed ? 'Assessment Passed! 🎉' : 'Assessment Completed'}
            </h3>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Your results have been recorded and your Career Readiness score has been updated.
            </p>

            <div className="inline-flex items-center gap-6 p-4 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 mb-6">
              <div>
                <p className="text-2xl font-black text-brand-600">{result.percentage}%</p>
                <p className="text-[11px] text-slate-500 font-semibold">Final Score</p>
              </div>
              <div className="h-8 w-px bg-slate-200"></div>
              <div>
                <p className="text-2xl font-black text-slate-800">{result.score} / {result.totalMarks}</p>
                <p className="text-[11px] text-slate-500 font-semibold">Correct Answers</p>
              </div>
              <div className="h-8 w-px bg-slate-200"></div>
              <div>
                <span className={`px-2.5 py-1 text-xs font-black rounded-full ${
                  result.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  {result.passed ? 'PASSED' : 'NEEDS PRACTICE'}
                </span>
                <p className="text-[11px] text-slate-500 font-semibold mt-0.5">Status</p>
              </div>
            </div>

            {/* Weak Topics Warning */}
            {result.weakTopics.length > 0 && (
              <div className="max-w-md mx-auto p-4 rounded-xl bg-amber-50 border border-amber-200 text-left mb-6">
                <div className="flex items-center gap-2 text-amber-900 font-bold text-xs mb-1">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>Detected Weak Areas:</span>
                </div>
                <ul className="text-xs text-amber-800 list-disc pl-5 space-y-0.5">
                  {result.weakTopics.map((t, idx) => (
                    <li key={idx}>{t}</li>
                  ))}
                </ul>
              </div>
            )}

            <button
              onClick={() => {
                setResult(null);
                setSelectedAnswers({});
                setCurrentIndex(0);
                setTimeLeft(600);
              }}
              className="px-5 py-2 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition shadow-sm"
            >
              Take Another Test
            </button>
          </div>

          {/* Question by question detailed explanations */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h4 className="font-bold text-slate-900 text-sm">Detailed Solutions & Explanations</h4>
            <div className="space-y-4">
              {result.questionResults?.map((qr, idx) => (
                <div key={idx} className={`p-4 rounded-xl border text-xs ${
                  qr.isCorrect ? 'bg-emerald-50/40 border-emerald-200' : 'bg-rose-50/40 border-rose-200'
                }`}>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <p className="font-bold text-slate-900">{idx + 1}. {qr.questionText}</p>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded shrink-0 ${
                      qr.isCorrect ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {qr.isCorrect ? 'Correct' : 'Incorrect'}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-slate-600 mb-2 font-medium">
                    <span>Your Answer: <strong className={qr.isCorrect ? 'text-emerald-700' : 'text-rose-700'}>{qr.selectedOption || 'Skipped'}</strong></span>
                    <span>Correct Answer: <strong className="text-emerald-700">{qr.correctOption}</strong></span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-white/80 border border-slate-200/80 text-slate-700">
                    <span className="font-bold text-slate-900">Explanation: </span>
                    {qr.explanation}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
