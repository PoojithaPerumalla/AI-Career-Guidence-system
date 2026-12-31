import React, { useState, useEffect } from 'react';
import { Trophy, Award, Lock, Sparkles, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';

export default function AchievementsView() {
  const [data, setData] = useState({ badges: [], unlockedCount: 0, totalCount: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        setLoading(true);
        const res = await api.getAchievements();
        setData(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchAchievements();
  }, []);

  if (loading) {
    return (
      <div className="text-center py-16">
        <div className="w-8 h-8 border-4 border-brand-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
        <p className="text-xs text-slate-500">Loading your achievements & badges...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" /> Milestones & Badges
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Unlock achievements as you solve coding problems, complete courses, and hit placement benchmarks.
          </p>
        </div>
        <div className="text-right">
          <span className="text-xl font-black text-amber-600">{data.unlockedCount} / {data.totalCount}</span>
          <span className="block text-[11px] text-slate-500 font-semibold">Unlocked</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {data.badges?.map((badge, idx) => (
          <div
            key={idx}
            className={`p-5 rounded-2xl border transition flex flex-col justify-between ${
              badge.isUnlocked
                ? 'bg-white border-slate-200 shadow-sm hover:border-amber-300'
                : 'bg-slate-50 border-slate-200 opacity-60'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-xl shadow-sm ${
                  badge.isUnlocked ? 'bg-gradient-to-tr from-amber-400 to-amber-200 text-white' : 'bg-slate-200 text-slate-400'
                }`}>
                  {badge.isUnlocked ? '🏆' : <Lock className="w-5 h-5" />}
                </div>

                {badge.isUnlocked ? (
                  <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Unlocked
                  </span>
                ) : (
                  <span className="px-2.5 py-0.5 text-[10px] font-bold rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                    Locked
                  </span>
                )}
              </div>

              <h4 className="font-bold text-slate-900 text-sm mb-1">{badge.title}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{badge.description}</p>
            </div>

            {badge.unlockedAt && (
              <p className="text-[10px] text-slate-400 font-medium pt-3 mt-3 border-t border-slate-100">
                Unlocked on: {new Date(badge.unlockedAt).toLocaleDateString()}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
