import React, { useState, useEffect } from 'react';
import { GitPullRequest, AlertTriangle, CheckCircle2, TrendingUp, Sparkles, ArrowRight, BookOpen } from 'lucide-react';
import { api } from '../../services/api';

export default function SkillGapVisualizer({ onActionClick }) {
  const [gapData, setGapData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGap = async () => {
      try {
        setLoading(true);
        const data = await api.getSkillGap();
        setGapData(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchGap();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        <p className="text-xs text-slate-500">Calculating precision skill matrix against role benchmarks...</p>
      </div>
    );
  }

  const {
    targetRole = 'Software Developer',
    overallAlignmentScore = 0,
    totalSkillsRequired = 0,
    weakSkillsCount = 0,
    missingSkillsCount = 0,
    skills = []
  } = gapData || {};

  const getStatusColor = (status) => {
    switch (status) {
      case 'Mastered': return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'Needs Practice': return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'Critical Gap': return 'text-orange-700 bg-orange-50 border-orange-200';
      case 'Missing': return 'text-rose-700 bg-rose-50 border-rose-200';
      default: return 'text-slate-600 bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Summary */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider rounded-full bg-brand-50 text-brand-700 border border-brand-200">
            Target Role: {targetRole}
          </span>
          <h2 className="text-xl font-black text-slate-900 mt-2">Precision Skill Gap Analysis</h2>
          <p className="text-xs text-slate-500 mt-1 max-w-xl">
            Our AI engine compares your current verified proficiencies against tier-1 campus hiring benchmarks for {targetRole}.
          </p>
        </div>

        {/* Big Alignment Metric Card */}
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center gap-6 shrink-0">
          <div>
            <p className="text-xs font-bold text-slate-500 uppercase">Role Alignment</p>
            <p className="text-3xl font-black text-brand-600">{overallAlignmentScore}%</p>
          </div>
          <div className="h-10 w-px bg-slate-200"></div>
          <div className="text-xs space-y-1">
            <p className="text-rose-600 font-bold">{missingSkillsCount} Missing Skills</p>
            <p className="text-amber-600 font-bold">{weakSkillsCount} Critical Gaps</p>
            <p className="text-emerald-600 font-bold">{skills.filter(s => s.status === 'Mastered').length} Mastered</p>
          </div>
        </div>
      </div>

      {/* Skills Breakdown Table / Cards */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="text-sm font-bold text-slate-900">Skill Competency Matrix</h3>

        <div className="space-y-3">
          {skills.map((skill, idx) => (
            <div
              key={idx}
              className="p-4 rounded-xl border border-slate-200 hover:border-slate-300 transition flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              {/* Skill Info & Progress Bar */}
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-xs text-slate-900">{skill.skillName}</h4>
                    <span className="text-[10px] text-slate-600 font-semibold bg-slate-100 px-2 py-0.5 rounded">
                      {skill.category}
                    </span>
                  </div>
                  <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full border ${getStatusColor(skill.status)}`}>
                    {skill.status}
                  </span>
                </div>

                {/* Benchmarks Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                    <span>Current: <strong className="text-slate-800">{skill.currentLevel}%</strong></span>
                    <span>Required Benchmark: <strong className="text-brand-700">{skill.targetBenchmark}%</strong></span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden relative">
                    {/* Required Target Indicator */}
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-slate-400 z-10"
                      style={{ left: `${skill.targetBenchmark}%` }}
                      title={`Target Benchmark: ${skill.targetBenchmark}%`}
                    ></div>
                    {/* Current Fill */}
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        skill.status === 'Mastered' ? 'bg-emerald-500' : (skill.status === 'Missing' ? 'bg-rose-500' : 'bg-amber-500')
                      }`}
                      style={{ width: `${Math.min(100, skill.currentLevel)}%` }}
                    ></div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-600 font-medium">
                  <span className="font-bold text-slate-800">Action Plan: </span>
                  {skill.recommendedAction}
                </p>
              </div>

              {/* Action Button */}
              <div className="shrink-0">
                <button
                  onClick={() => onActionClick && onActionClick(skill.skillName)}
                  className="w-full md:w-auto px-4 py-2 text-xs font-bold text-brand-700 bg-brand-50 hover:bg-brand-100 rounded-xl border border-brand-200 transition flex items-center justify-center gap-1"
                >
                  <BookOpen className="w-3.5 h-3.5" /> Practice Skill
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
