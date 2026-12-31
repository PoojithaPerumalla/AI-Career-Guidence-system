import React, { useState, useEffect } from 'react';
import { FileText, Sparkles, CheckCircle2, AlertTriangle, ArrowRight, Upload, RefreshCw } from 'lucide-react';
import { api } from '../../services/api';

export default function ResumeAnalyzerView({ onScanSuccess }) {
  const [resumeText, setResumeText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLatest = async () => {
      try {
        setLoading(true);
        const data = await api.getLatestResume();
        if (data?.resume) {
          setAnalysis(data.resume);
          setResumeText(data.resume.resumeText || '');
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchLatest();
  }, []);

  const handleAnalyze = async () => {
    if (!resumeText.trim()) return;
    try {
      setAnalyzing(true);
      const res = await api.analyzeResume(resumeText);
      setAnalysis(res);
      if (onScanSuccess) onScanSuccess();
    } catch (err) {
      alert(err.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const loadSampleResume = () => {
    setResumeText(
      `Alex Kumar | alex.kumar@college.edu | +91-9876543210
Computer Science & Engineering Student (2026 Batch)

Technical Skills:
- Languages: Python, Java, JavaScript, C++, SQL
- Frameworks & Web: React, Node.js, Express, REST APIs, Tailwind CSS
- Databases & Tools: PostgreSQL, SQLite, Git, GitHub, Docker, Postman

Projects:
1. Campus2Career - Personalized Career & Placement Preparation Platform
   - Architected full-stack portal with Node.js, Express, and React, handling dynamic 4-year roadmaps.
   - Built ATS resume analyzer and real-time coding assessment engine with 99.9% uptime.
2. Distributed Task Scheduler
   - Designed priority job queue in Python using Redis and Docker, reducing execution latency by 35%.

Achievements:
- Solved 150+ algorithmic problems across LeetCode & Codeforces.
- Finalist at National Smart Campus Hackathon 2025.
Links: github.com/alex-dev, linkedin.com/in/alex-dev`
    );
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider rounded-full bg-brand-50 text-brand-700 border border-brand-200">
            ATS Screening Engine
          </span>
          <h2 className="text-xl font-bold text-slate-900 mt-2">AI Resume & Keyword Analyzer</h2>
          <p className="text-xs text-slate-500 mt-1">
            Automated scanning system evaluating your resume against campus recruiter applicant tracking systems (ATS).
          </p>
        </div>

        <button
          onClick={loadSampleResume}
          className="px-3.5 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
        >
          Load Sample Resume
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Text Input (6 cols) */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Paste Resume Content</h3>
            <span className="text-[11px] text-slate-400 font-mono">{resumeText.split(/\s+/).filter(Boolean).length} Words</span>
          </div>

          <textarea
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            rows={14}
            placeholder="Paste your plain text resume or project bullet points here..."
            className="w-full text-xs font-mono p-4 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-brand-500 leading-relaxed text-slate-800 bg-slate-50/50"
          />

          <button
            onClick={handleAnalyze}
            disabled={analyzing || !resumeText.trim()}
            className="w-full py-2.5 text-xs font-extrabold text-white bg-brand-600 hover:bg-brand-700 rounded-xl transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            {analyzing ? 'Scanning Keywords & ATS Match...' : 'Scan Resume for ATS Compatibility'}
          </button>
        </div>

        {/* Right Column: ATS Report (6 cols) */}
        <div className="lg:col-span-6 space-y-4">
          {analysis ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
              {/* Score Gauge Card */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-gradient-to-r from-slate-900 to-brand-950 text-white">
                <div>
                  <p className="text-xs font-bold text-brand-300 uppercase">ATS Compatibility Score</p>
                  <p className="text-3xl font-black text-amber-400 mt-1">{analysis.atsScore || analysis.ats_score} / 100</p>
                  <p className="text-[11px] text-slate-300 mt-0.5">
                    {analysis.atsScore >= 75 ? 'Strong match for Tier-1 engineering roles' : 'Needs keyword & metric optimization'}
                  </p>
                </div>
                <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center border-2 border-white/20">
                  <FileText className="w-8 h-8 text-white" />
                </div>
              </div>

              {/* Identified Skills */}
              <div>
                <h4 className="text-xs font-bold text-slate-800 mb-2">
                  Extracted Technical Keywords ({analysis.parsedSkills?.length || 0}):
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {analysis.parsedSkills?.map((s, i) => (
                    <span key={i} className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      ✓ {s}
                    </span>
                  ))}
                </div>
              </div>

              {/* Missing Skills Warning */}
              {analysis.missingSkills && analysis.missingSkills.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-rose-700 mb-2 flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" /> Missing Role Skills:
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {analysis.missingSkills.map((s, i) => (
                      <span key={i} className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                        + {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Strengths */}
              {analysis.strengths && analysis.strengths.length > 0 && (
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                  <p className="text-xs font-bold text-slate-900">Key Strengths:</p>
                  <ul className="text-xs text-slate-600 space-y-1">
                    {analysis.strengths.map((str, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Suggestions */}
              {analysis.suggestions && analysis.suggestions.length > 0 && (
                <div className="p-3.5 rounded-xl bg-amber-50/70 border border-amber-200 space-y-1.5">
                  <p className="text-xs font-bold text-amber-900">Optimization Suggestions:</p>
                  <ul className="text-xs text-amber-800 space-y-1">
                    {analysis.suggestions.map((sug, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span className="text-amber-600">•</span>
                        <span>{sug}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-medium">Paste your resume text and click "Scan Resume" to view your ATS compatibility score.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
