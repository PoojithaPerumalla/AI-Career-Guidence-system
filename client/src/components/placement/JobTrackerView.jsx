import React, { useState, useEffect } from 'react';
import { Briefcase, Building, MapPin, CheckCircle, Clock, Calendar, Check, ExternalLink } from 'lucide-react';
import { api } from '../../services/api';

export default function JobTrackerView({ onApplySuccess }) {
  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyingJobId, setApplyingJobId] = useState(null);
  const [viewMode, setViewMode] = useState('board'); // 'board' or 'applications'

  const fetchData = async () => {
    try {
      setLoading(true);
      const [jobsData, appsData] = await Promise.all([
        api.getJobs(),
        api.getJobApplications()
      ]);
      setJobs(jobsData);
      setApplications(appsData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApply = async (jobId) => {
    try {
      setApplyingJobId(jobId);
      await api.applyJob(jobId);
      await fetchData();
      if (onApplySuccess) onApplySuccess();
    } catch (err) {
      alert(err.message);
    } finally {
      setApplyingJobId(null);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Selected': return 'bg-emerald-100 text-emerald-800 border-emerald-300';
      case 'Interview': return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'Assessment': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'Applied': return 'bg-amber-100 text-amber-800 border-amber-300';
      case 'Rejected': return 'bg-rose-100 text-rose-800 border-rose-300';
      default: return 'bg-slate-100 text-slate-800 border-slate-300';
    }
  };

  // Compute pipeline metrics
  const counts = {
    applied: applications.length,
    tests: applications.filter(a => a.status === 'Assessment').length,
    interviews: applications.filter(a => a.status === 'Interview').length,
    selected: applications.filter(a => a.status === 'Selected').length
  };

  return (
    <div className="space-y-6">
      {/* Overview Metric Bar (Requirement 17) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-brand-600" /> Campus Placement Job Tracker
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Browse campus recruitment drives, verify departmental eligibility, and track your interview pipeline.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setViewMode('board')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                viewMode === 'board' ? 'bg-brand-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Open Jobs
            </button>
            <button
              onClick={() => setViewMode('applications')}
              className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                viewMode === 'applications' ? 'bg-brand-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              My Applications ({applications.length})
            </button>
          </div>
        </div>

        {/* Pipeline Metrics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <p className="text-2xl font-black text-slate-800">{counts.applied}</p>
            <p className="text-xs font-bold text-slate-500 mt-0.5">Applied</p>
          </div>
          <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200">
            <p className="text-2xl font-black text-blue-700">{counts.tests}</p>
            <p className="text-xs font-bold text-blue-600 mt-0.5">Online Tests</p>
          </div>
          <div className="p-3.5 rounded-xl bg-purple-50/60 border border-purple-200">
            <p className="text-2xl font-black text-purple-700">{counts.interviews}</p>
            <p className="text-xs font-bold text-purple-600 mt-0.5">Interviews</p>
          </div>
          <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200">
            <p className="text-2xl font-black text-emerald-700">{counts.selected}</p>
            <p className="text-xs font-bold text-emerald-600 mt-0.5">Offers / Selected 🎉</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      {viewMode === 'board' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {jobs.map(job => (
            <div
              key={job.id}
              className="bg-white rounded-2xl border border-slate-200 hover:border-brand-300 hover:shadow-md transition flex flex-col justify-between overflow-hidden"
            >
              <div className="p-5 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                    <img src={job.company_logo} alt={job.company_name} className="w-full h-full object-cover" />
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-black text-slate-900 block">₹{job.package_lpa} LPA</span>
                    <span className="text-[10px] text-slate-500 font-semibold">{job.job_type}</span>
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-sm text-slate-900 line-clamp-1">{job.role_title}</h3>
                  <p className="text-xs font-semibold text-slate-600 flex items-center gap-1 mt-0.5">
                    <Building className="w-3 h-3 text-slate-400" /> {job.company_name}
                  </p>
                  <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3 text-slate-400" /> {job.location}
                  </p>
                </div>

                {/* Eligibility Tag */}
                <div className="pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5 text-[11px] mb-1">
                    <span className={`w-2 h-2 rounded-full ${job.isEligible ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                    <span className={job.isEligible ? 'text-emerald-700 font-bold' : 'text-amber-700 font-semibold'}>
                      {job.eligibilityReason}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 line-clamp-2">{job.description}</p>
                </div>

                {/* Skills */}
                <div className="flex flex-wrap gap-1 pt-1">
                  {job.requiredSkills?.slice(0, 3).map((sk, idx) => (
                    <span key={idx} className="text-[10px] font-semibold bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>

              {/* Bottom Action */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[10px] text-slate-500 flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> Due: {job.application_deadline}
                </span>

                {job.applicationStatus ? (
                  <span className={`px-2.5 py-1 text-xs font-bold rounded-lg border ${getStatusColor(job.applicationStatus)}`}>
                    ✓ {job.applicationStatus}
                  </span>
                ) : (
                  <button
                    onClick={() => handleApply(job.id)}
                    disabled={applyingJobId === job.id}
                    className="px-3.5 py-1.5 text-xs font-bold text-white bg-brand-600 hover:bg-brand-700 rounded-lg transition shadow-sm disabled:opacity-50"
                  >
                    {applyingJobId === job.id ? 'Submitting...' : 'Apply Now'}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Applications Pipeline Table */
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-slate-100 bg-slate-50">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Active Job Applications</h3>
          </div>
          {applications.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No applications in your tracker yet. Apply from the job board!
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {applications.map(app => (
                <div key={app.application_id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden shrink-0">
                      <img src={app.company_logo} alt={app.company_name} className="w-full h-full object-cover" />
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-slate-900">{app.role_title}</h4>
                      <p className="text-[11px] text-slate-500">{app.company_name} • {app.location} • ₹{app.package_lpa} LPA</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">Applied: {new Date(app.applied_at).toLocaleDateString()}</p>
                    </div>
                  </div>

                  <span className={`px-3 py-1 text-xs font-bold rounded-lg border shrink-0 ${getStatusColor(app.status)}`}>
                    {app.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
