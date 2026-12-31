import React, { useState, useEffect } from 'react';
import { Compass, CheckCircle2, Clock, Lock, Sparkles, ChevronRight, BookOpen, Check } from 'lucide-react';
import { api } from '../../services/api';

export default function RoadmapTimeline({ onStatusChange }) {
  const [roadmapData, setRoadmapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedYear, setSelectedYear] = useState('all');

  const fetchRoadmap = async () => {
    try {
      setLoading(true);
      const data = await api.getRoadmap();
      setRoadmapData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const handleToggleStatus = async (itemId, currentStatus) => {
    const nextStatus = currentStatus === 'completed' ? 'in_progress' : 'completed';
    try {
      await api.updateRoadmapItemStatus(itemId, nextStatus);
      await fetchRoadmap();
      if (onStatusChange) onStatusChange();
    } catch (err) {
      alert(err.message);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        <p className="text-xs text-slate-500">Generating your progressive 4-year career roadmap...</p>
      </div>
    );
  }

  const { roadmap, items = [] } = roadmapData || {};

  const filteredItems = items.filter(item => {
    if (selectedYear === 'all') return true;
    return item.year_stage === parseInt(selectedYear);
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'completed':
        return (
          <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Completed
          </span>
        );
      case 'in_progress':
        return (
          <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-brand-50 text-brand-700 border border-brand-200 flex items-center gap-1">
            <Clock className="w-3 h-3 text-brand-600 animate-spin" /> In Progress
          </span>
        );
      case 'locked':
        return (
          <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-slate-100 text-slate-500 border border-slate-200 flex items-center gap-1">
            <Lock className="w-3 h-3 text-slate-400" /> Locked
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-slate-50 text-slate-600 border border-slate-200">
            Pending
          </span>
        );
    }
  };

  const getYearTitle = (year) => {
    switch (year) {
      case 1: return '1st Year — Programming Foundation';
      case 2: return '2nd Year — Aptitude + Core CS';
      case 3: return '3rd Year — Placement Training';
      case 4: return '4th Year — Job Preparation & Offers 🎯';
      default: return `Year ${year}`;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 text-[10px] font-extrabold rounded-full bg-brand-50 text-brand-700 border border-brand-200">
              Personalized for {roadmap?.target_role}
            </span>
          </div>
          <h2 className="text-xl font-bold text-slate-900">{roadmap?.title || '4-Year Engineering Career Roadmap'}</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Step-by-step milestones guiding you systematically from your 1st semester to Day-1 placement.
          </p>
        </div>

        {/* Year Filter Buttons */}
        <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
          {['all', '1', '2', '3', '4'].map(y => (
            <button
              key={y}
              onClick={() => setSelectedYear(y)}
              className={`px-3 py-1.5 rounded-lg transition ${
                selectedYear === y ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {y === 'all' ? 'All Years' : `${y}${y === '1' ? 'st' : (y === '2' ? 'nd' : (y === '3' ? 'rd' : 'th'))} Yr`}
            </button>
          ))}
        </div>
      </div>

      {/* Visual Timeline Stream */}
      <div className="space-y-8">
        {[1, 2, 3, 4].filter(y => selectedYear === 'all' || parseInt(selectedYear) === y).map(year => {
          const yearItems = items.filter(i => i.year_stage === year);
          if (yearItems.length === 0) return null;

          return (
            <div key={year} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100 mb-6">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center font-black text-sm shadow-md">
                  {year}
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-sm">{getYearTitle(year)}</h3>
                  <p className="text-[11px] text-slate-500 font-medium">
                    {yearItems.filter(i => i.status === 'completed').length} of {yearItems.length} Milestones Cleared
                  </p>
                </div>
              </div>

              {/* Items in this Year */}
              <div className="space-y-4">
                {yearItems.map((item, idx) => (
                  <div
                    key={item.id}
                    className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      item.status === 'completed'
                        ? 'bg-slate-50/70 border-slate-200'
                        : (item.status === 'in_progress' ? 'bg-brand-50/40 border-brand-300 shadow-sm' : 'bg-white border-slate-200')
                    }`}
                  >
                    <div className="flex items-start gap-3 flex-1">
                      <div className="mt-1">
                        {item.status === 'completed' ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-600 fill-emerald-100" />
                        ) : item.status === 'locked' ? (
                          <Lock className="w-5 h-5 text-slate-400" />
                        ) : (
                          <div className="w-5 h-5 rounded-full border-2 border-brand-500 flex items-center justify-center text-[10px] font-bold text-brand-600">
                            {idx + 1}
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className={`text-xs font-bold ${item.status === 'completed' ? 'text-slate-700' : 'text-slate-900'}`}>
                            {item.title}
                          </h4>
                          {getStatusBadge(item.status)}
                        </div>
                        <p className="text-[11px] text-slate-500 leading-relaxed">{item.description}</p>

                        {/* Resources */}
                        {item.resources && item.resources.length > 0 && (
                          <div className="mt-2 flex flex-wrap items-center gap-2">
                            {item.resources.map((res, rIdx) => (
                              <span key={rIdx} className="text-[10px] font-semibold text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200 flex items-center gap-1">
                                <BookOpen className="w-2.5 h-2.5 text-brand-500" /> {res}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Toggle button */}
                    <div className="shrink-0 flex items-center gap-2">
                      {item.status !== 'locked' && (
                        <button
                          onClick={() => handleToggleStatus(item.id, item.status)}
                          className={`px-3 py-1.5 text-xs font-bold rounded-lg border transition flex items-center gap-1 ${
                            item.status === 'completed'
                              ? 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                              : 'bg-brand-600 text-white border-brand-600 hover:bg-brand-700 shadow-sm'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          {item.status === 'completed' ? 'Mark In Progress' : 'Mark Milestone Complete'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
